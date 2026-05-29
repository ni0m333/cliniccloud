import bcrypt from 'bcryptjs';
import { withTransaction } from '../db/pool.js';
import { doctorRepository } from '../repositories/doctor.repository.js';
import { specialtyRepository } from '../repositories/specialty.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/app-error.js';

const PASSWORD_SALT_ROUNDS = 10;

const normalizeEmail = (email) => email.trim().toLowerCase();

const validateRequiredString = (value, fieldName) => {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required`, 400);
  }
};

const validateAvailability = (availability) => {
  if (!Array.isArray(availability) || availability.length === 0) {
    throw new AppError('availability is required', 400);
  }

  for (const slot of availability) {
    if (!Number.isInteger(slot.weekday) || slot.weekday < 1 || slot.weekday > 7) {
      throw new AppError('availability.weekday must be between 1 and 7', 400);
    }

    validateRequiredString(slot.startTime, 'availability.startTime');
    validateRequiredString(slot.endTime, 'availability.endTime');
  }
};

export const doctorService = {
  list(filters) {
    return doctorRepository.findAll(filters);
  },

  async create(payload) {
    validateRequiredString(payload.fullName, 'fullName');
    validateRequiredString(payload.email, 'email');
    validateRequiredString(payload.password, 'password');
    validateRequiredString(payload.specialtyId, 'specialtyId');
    validateRequiredString(payload.licenseNumber, 'licenseNumber');
    validateAvailability(payload.availability);

    if (payload.password.length < 8) {
      throw new AppError('Password must have at least 8 characters', 400);
    }

    const specialty = await specialtyRepository.findById(payload.specialtyId);

    if (!specialty || !specialty.isActive) {
      throw new AppError('Specialty not found', 404);
    }

    const email = normalizeEmail(payload.email);
    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await bcrypt.hash(payload.password, PASSWORD_SALT_ROUNDS);

    // Cloud Note:
    // Crear usuario, perfil medico y disponibilidad en una transaccion evita
    // estados parciales. En RDS/Azure Database esto preserva consistencia ACID.
    const doctorId = await withTransaction(async (client) => {
      const user = await userRepository.create({
        fullName: payload.fullName.trim(),
        email,
        passwordHash,
        role: 'DOCTOR',
        documentNumber: payload.documentNumber,
        phone: payload.phone,
        address: payload.address,
      }, client);

      const doctor = await doctorRepository.create({
        userId: user.id,
        specialtyId: payload.specialtyId,
        licenseNumber: payload.licenseNumber.trim(),
        bio: payload.bio,
        office: payload.office,
        consultationDurationMinutes: payload.consultationDurationMinutes,
      }, client);

      await doctorRepository.addAvailability(doctor.id, payload.availability, client);

      return doctor.id;
    });

    return doctorRepository.findById(doctorId);
  },

  async getCurrentDoctor(userId) {
    const doctor = await doctorRepository.findByUserId(userId);

    if (!doctor || !doctor.isActive) {
      throw new AppError('Doctor profile not found', 404);
    }

    return doctor;
  },
};
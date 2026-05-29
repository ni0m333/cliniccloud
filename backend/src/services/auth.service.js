import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/app-error.js';
import { tokenService } from './token.service.js';

const PASSWORD_SALT_ROUNDS = 10;
const PUBLIC_REGISTRATION_ROLE = 'PATIENT';
const PRIVILEGED_ROLES = ['ADMIN', 'DOCTOR'];

const normalizeEmail = (email) => email.trim().toLowerCase();

const validateRequiredString = (value, fieldName) => {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required`, 400);
  }
};

const resolveRegistrationRole = ({ requestedRole, adminRegistrationCode }) => {
  if (!requestedRole || requestedRole === PUBLIC_REGISTRATION_ROLE) {
    return PUBLIC_REGISTRATION_ROLE;
  }

  if (requestedRole === 'ADMIN') {
    if (!env.auth.adminRegistrationCode || adminRegistrationCode !== env.auth.adminRegistrationCode) {
      throw new AppError('Invalid admin registration code', 403);
    }

    return 'ADMIN';
  }

  if (requestedRole === 'DOCTOR') {
    // Cloud Note:
    // Los medicos no se autoregistran desde la landing. El alta la realiza un
    // administrador para mantener control de matricula, especialidad y agenda.
    throw new AppError('Doctor users must be created by an administrator', 403);
  }

  throw new AppError('Invalid role', 400);
};

export const authService = {
  async register(payload) {
    validateRequiredString(payload.fullName, 'fullName');
    validateRequiredString(payload.email, 'email');
    validateRequiredString(payload.password, 'password');

    if (payload.password.length < 8) {
      throw new AppError('Password must have at least 8 characters', 400);
    }

    const email = normalizeEmail(payload.email);
    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError('Email is already registered', 409);
    }

    const role = resolveRegistrationRole({
      requestedRole: payload.role,
      adminRegistrationCode: payload.adminRegistrationCode,
    });

    // Cloud Note:
    // La contrasena nunca se guarda en texto plano. Persistimos un hash bcrypt,
    // reduciendo impacto si la base administrada fuera comprometida.
    const passwordHash = await bcrypt.hash(payload.password, PASSWORD_SALT_ROUNDS);

    const user = await userRepository.create({
      fullName: payload.fullName.trim(),
      email,
      passwordHash,
      role,
      documentNumber: payload.documentNumber,
      phone: payload.phone,
    });

    const accessToken = tokenService.signAccessToken(user);

    return { user, accessToken };
  },

  async login(payload) {
    validateRequiredString(payload.email, 'email');
    validateRequiredString(payload.password, 'password');

    const email = normalizeEmail(payload.email);
    const user = await userRepository.findByEmail(email);

    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const publicUser = await userRepository.findPublicById(user.id);
    const accessToken = tokenService.signAccessToken(user);

    return { user: publicUser, accessToken };
  },

  async getProfile(userId) {
    const user = await userRepository.findPublicById(userId);

    if (!user || !user.isActive) {
      throw new AppError('User not found', 404);
    }

    return user;
  },

  isPrivilegedRole(role) {
    return PRIVILEGED_ROLES.includes(role);
  },
};
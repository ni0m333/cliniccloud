import { clinicAppointmentRepository } from '../repositories/clinic-appointment.repository.js';
import { doctorRepository } from '../repositories/doctor.repository.js';
import { medicalFileRepository } from '../repositories/medical-file.repository.js';
import { AppError } from '../utils/app-error.js';

const VALID_STATUSES = ['CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'];

const validateRequiredString = (value, fieldName) => {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required`, 400);
  }
};

const timeToMinutes = (value) => {
  const [hours, minutes] = String(value).slice(0, 5).split(':').map(Number);
  return hours * 60 + minutes;
};

const minutesToTime = (value) => {
  const hours = Math.floor(value / 60).toString().padStart(2, '0');
  const minutes = (value % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

const getIsoWeekday = (dateValue) => {
  const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    throw new AppError('appointmentDate must use YYYY-MM-DD format', 400);
  }

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const dayOfWeek = date.getUTCDay();

  return dayOfWeek === 0 ? 7 : dayOfWeek;
};

const overlapsBookedSlot = (startMinutes, bookedAppointments) => {
  return bookedAppointments.some((appointment) => timeToMinutes(appointment.startTime) === startMinutes);
};

export const clinicAppointmentService = {
  async getFreeSlots(doctorId, date) {
    validateRequiredString(doctorId, 'doctorId');
    validateRequiredString(date, 'date');

    const doctor = await doctorRepository.findById(doctorId);

    if (!doctor || !doctor.isActive) {
      throw new AppError('Doctor not found', 404);
    }

    const weekday = getIsoWeekday(date);
    const availability = await doctorRepository.findAvailabilityByWeekday(doctorId, weekday);
    const bookedAppointments = await clinicAppointmentRepository.findBookedByDoctorAndDate(doctorId, date);
    const duration = doctor.consultationDurationMinutes;
    const slots = [];

    for (const range of availability) {
      let cursor = timeToMinutes(range.startTime);
      const end = timeToMinutes(range.endTime);

      while (cursor + duration <= end) {
        if (!overlapsBookedSlot(cursor, bookedAppointments)) {
          slots.push({
            startTime: minutesToTime(cursor),
            endTime: minutesToTime(cursor + duration),
          });
        }

        cursor += duration;
      }
    }

    return {
      doctor,
      date,
      slots,
    };
  },

  async reserve(patientId, payload) {
    validateRequiredString(payload.doctorId, 'doctorId');
    validateRequiredString(payload.specialtyId, 'specialtyId');
    validateRequiredString(payload.appointmentDate, 'appointmentDate');
    validateRequiredString(payload.startTime, 'startTime');

    const doctor = await doctorRepository.findById(payload.doctorId);

    if (!doctor || !doctor.isActive) {
      throw new AppError('Doctor not found', 404);
    }

    if (doctor.specialtyId !== payload.specialtyId) {
      throw new AppError('Doctor does not belong to selected specialty', 409);
    }

    const { slots } = await this.getFreeSlots(payload.doctorId, payload.appointmentDate);
    const requestedSlot = slots.find((slot) => slot.startTime === String(payload.startTime).slice(0, 5));

    if (!requestedSlot) {
      throw new AppError('Selected slot is not available', 409);
    }

    try {
      return await clinicAppointmentRepository.create({
        patientId,
        doctorId: payload.doctorId,
        specialtyId: payload.specialtyId,
        appointmentDate: payload.appointmentDate,
        startTime: requestedSlot.startTime,
        endTime: requestedSlot.endTime,
        reason: payload.reason,
        patientNotes: payload.patientNotes,
      });
    } catch (error) {
      if (error.code === '23505') {
        throw new AppError('Selected slot is no longer available', 409);
      }

      throw error;
    }
  },

  listPatientAppointments(patientId) {
    return clinicAppointmentRepository.findByPatientId(patientId);
  },

  async listDoctorAgenda(userId, date) {
    validateRequiredString(date, 'date');

    const doctor = await doctorRepository.findByUserId(userId);

    if (!doctor) {
      throw new AppError('Doctor profile not found', 404);
    }

    return clinicAppointmentRepository.findByDoctorIdAndDate(doctor.id, date);
  },

  listAll(filters) {
    return clinicAppointmentRepository.findAll(filters);
  },

  async updateStatus(appointmentId, payload, user) {
    validateRequiredString(payload.status, 'status');

    if (!VALID_STATUSES.includes(payload.status)) {
      throw new AppError('Invalid appointment status', 400);
    }

    const appointment = await clinicAppointmentRepository.findById(appointmentId);

    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    if (user.role === 'DOCTOR') {
      const doctor = await doctorRepository.findByUserId(user.id);

      if (!doctor || doctor.id !== appointment.doctorId) {
        throw new AppError('Forbidden', 403);
      }
    }

    return clinicAppointmentRepository.updateStatus({
      appointmentId,
      status: payload.status,
      doctorNotes: payload.doctorNotes,
      cancelledBy: payload.status === 'CANCELLED' ? user.id : null,
    });
  },

  async getAdminDashboard() {
    const appointmentMetrics = await clinicAppointmentRepository.getAdminDashboard();
    const doctors = await doctorRepository.findAll();
    const files = await medicalFileRepository.findAll();

    return {
      ...appointmentMetrics,
      activeDoctors: doctors.length,
      medicalFiles: files.length,
    };
  },
};
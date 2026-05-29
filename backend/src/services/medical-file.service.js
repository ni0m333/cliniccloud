import { clinicAppointmentRepository } from '../repositories/clinic-appointment.repository.js';
import { doctorRepository } from '../repositories/doctor.repository.js';
import { medicalFileRepository } from '../repositories/medical-file.repository.js';
import { AppError } from '../utils/app-error.js';
import { fileStorageService } from './file-storage.service.js';

export const medicalFileService = {
  async uploadForAppointment(appointmentId, file, uploader, payload = {}) {
    if (!file) {
      throw new AppError('PDF file is required in form field "file"', 400);
    }

    const appointment = await clinicAppointmentRepository.findById(appointmentId);

    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    const doctor = await doctorRepository.findByUserId(uploader.id);

    if (!doctor || doctor.id !== appointment.doctorId) {
      throw new AppError('Forbidden', 403);
    }

    // Cloud Note:
    // Primero guardamos el PDF en storage externo y luego la metadata en DB.
    // Si migramos a S3/Blob, este servicio no cambia; solo cambia el provider.
    const storedFile = await fileStorageService.saveMedicalPdf(file);

    const medicalFile = await medicalFileRepository.create({
      appointmentId,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      uploadedBy: uploader.id,
      title: payload.title || `Informe ${appointment.specialtyName}`,
      ...storedFile,
    });

    await clinicAppointmentRepository.updateStatus({
      appointmentId,
      status: 'COMPLETED',
      doctorNotes: payload.doctorNotes,
      cancelledBy: null,
    });

    return medicalFile;
  },

  listPatientFiles(patientId) {
    return medicalFileRepository.findByPatientId(patientId);
  },

  listAllFiles() {
    return medicalFileRepository.findAll();
  },

  async prepareDownload(fileId, requester) {
    const medicalFile = await medicalFileRepository.findById(fileId);

    if (!medicalFile) {
      throw new AppError('Medical file not found', 404);
    }

    if (requester.role === 'PATIENT' && medicalFile.patientId !== requester.id) {
      throw new AppError('Forbidden', 403);
    }

    if (requester.role === 'DOCTOR') {
      const doctor = await doctorRepository.findByUserId(requester.id);

      if (!doctor || medicalFile.doctorId !== doctor.id) {
        throw new AppError('Forbidden', 403);
      }
    }

    const fileBuffer = await fileStorageService.readMedicalPdf(medicalFile.storagePath);

    return {
      medicalFile,
      fileBuffer,
    };
  },
};
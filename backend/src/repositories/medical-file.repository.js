import { query } from '../db/pool.js';

const medicalFileFields = `
  mf.id,
  mf.appointment_id AS "appointmentId",
  mf.patient_id AS "patientId",
  patient.full_name AS "patientName",
  mf.doctor_id AS "doctorId",
  doctor_user.full_name AS "doctorName",
  mf.uploaded_by AS "uploadedBy",
  mf.title,
  mf.original_file_name AS "originalFileName",
  mf.stored_file_name AS "storedFileName",
  mf.storage_path AS "storagePath",
  mf.mime_type AS "mimeType",
  mf.file_size_bytes AS "fileSizeBytes",
  mf.status,
  mf.created_at AS "createdAt",
  mf.updated_at AS "updatedAt"
`;

const medicalFileJoin = `
  FROM medical_files mf
  INNER JOIN users patient ON patient.id = mf.patient_id
  LEFT JOIN doctors d ON d.id = mf.doctor_id
  LEFT JOIN users doctor_user ON doctor_user.id = d.user_id
`;

export const medicalFileRepository = {
  async create(file) {
    const result = await query(
      `INSERT INTO medical_files (
        appointment_id,
        patient_id,
        doctor_id,
        uploaded_by,
        title,
        original_file_name,
        stored_file_name,
        storage_path,
        mime_type,
        file_size_bytes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        file.appointmentId || null,
        file.patientId,
        file.doctorId || null,
        file.uploadedBy || null,
        file.title,
        file.originalFileName,
        file.storedFileName,
        file.storagePath,
        file.mimeType,
        file.fileSizeBytes,
      ],
    );

    return this.findById(result.rows[0].id);
  },

  async findById(id) {
    const result = await query(
      `SELECT ${medicalFileFields}
       ${medicalFileJoin}
       WHERE mf.id = $1`,
      [id],
    );

    return result.rows[0] || null;
  },

  async findByPatientId(patientId) {
    const result = await query(
      `SELECT ${medicalFileFields}
       ${medicalFileJoin}
       WHERE mf.patient_id = $1
       ORDER BY mf.created_at DESC`,
      [patientId],
    );

    return result.rows;
  },

  async findAll() {
    const result = await query(
      `SELECT ${medicalFileFields}
       ${medicalFileJoin}
       ORDER BY mf.created_at DESC`,
    );

    return result.rows;
  },
};
import { query } from '../db/pool.js';

const appointmentFields = `
  a.id,
  a.patient_id AS "patientId",
  patient.full_name AS "patientName",
  patient.email AS "patientEmail",
  a.doctor_id AS "doctorId",
  doctor_user.full_name AS "doctorName",
  a.specialty_id AS "specialtyId",
  s.name AS "specialtyName",
  a.appointment_date AS "appointmentDate",
  a.start_time AS "startTime",
  a.end_time AS "endTime",
  a.reason,
  a.status,
  a.patient_notes AS "patientNotes",
  a.doctor_notes AS "doctorNotes",
  a.created_at AS "createdAt",
  a.updated_at AS "updatedAt"
`;

const appointmentJoin = `
  FROM appointments a
  INNER JOIN users patient ON patient.id = a.patient_id
  INNER JOIN doctors d ON d.id = a.doctor_id
  INNER JOIN users doctor_user ON doctor_user.id = d.user_id
  INNER JOIN specialties s ON s.id = a.specialty_id
`;

export const clinicAppointmentRepository = {
  async create(appointment) {
    const result = await query(
      `INSERT INTO appointments (
        patient_id,
        doctor_id,
        specialty_id,
        appointment_date,
        start_time,
        end_time,
        reason,
        status,
        patient_notes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'CONFIRMED', $8)
       RETURNING id`,
      [
        appointment.patientId,
        appointment.doctorId,
        appointment.specialtyId,
        appointment.appointmentDate,
        appointment.startTime,
        appointment.endTime,
        appointment.reason || null,
        appointment.patientNotes || null,
      ],
    );

    return this.findById(result.rows[0].id);
  },

  async findById(id) {
    const result = await query(
      `SELECT ${appointmentFields}
       ${appointmentJoin}
       WHERE a.id = $1`,
      [id],
    );

    return result.rows[0] || null;
  },

  async findBookedByDoctorAndDate(doctorId, appointmentDate) {
    const result = await query(
      `SELECT start_time AS "startTime", end_time AS "endTime", status
       FROM appointments
       WHERE doctor_id = $1
        AND appointment_date = $2
        AND status IN ('PENDING', 'CONFIRMED', 'COMPLETED')
       ORDER BY start_time ASC`,
      [doctorId, appointmentDate],
    );

    return result.rows;
  },

  async findByPatientId(patientId) {
    const result = await query(
      `SELECT ${appointmentFields}
       ${appointmentJoin}
       WHERE a.patient_id = $1
       ORDER BY a.appointment_date DESC, a.start_time DESC`,
      [patientId],
    );

    return result.rows;
  },

  async findByDoctorIdAndDate(doctorId, appointmentDate) {
    const result = await query(
      `SELECT ${appointmentFields}
       ${appointmentJoin}
       WHERE a.doctor_id = $1 AND a.appointment_date = $2
       ORDER BY a.start_time ASC`,
      [doctorId, appointmentDate],
    );

    return result.rows;
  },

  async findAll(filters = {}) {
    const values = [];
    const conditions = [];

    if (filters.date) {
      values.push(filters.date);
      conditions.push(`a.appointment_date = $${values.length}`);
    }

    if (filters.status) {
      values.push(filters.status);
      conditions.push(`a.status = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT ${appointmentFields}
       ${appointmentJoin}
       ${whereClause}
       ORDER BY a.appointment_date DESC, a.start_time DESC`,
      values,
    );

    return result.rows;
  },

  async updateStatus({ appointmentId, status, doctorNotes, cancelledBy }) {
    await query(
      `UPDATE appointments
       SET
        status = $2::varchar,
        doctor_notes = COALESCE($3::text, doctor_notes),
        cancelled_by = CASE WHEN $2::varchar = 'CANCELLED' THEN $4::uuid ELSE cancelled_by END,
        cancelled_at = CASE WHEN $2::varchar = 'CANCELLED' THEN NOW() ELSE cancelled_at END
       WHERE id = $1::uuid`,
      [appointmentId, status, doctorNotes || null, cancelledBy || null],
    );

    return this.findById(appointmentId);
  },

  async getAdminDashboard() {
    const result = await query(
      `SELECT
        COUNT(*)::int AS "totalAppointments",
        COUNT(*) FILTER (WHERE status = 'CONFIRMED')::int AS "confirmedAppointments",
        COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS "completedAppointments",
        COUNT(*) FILTER (WHERE appointment_date = CURRENT_DATE)::int AS "todayAppointments"
       FROM appointments`,
    );

    return result.rows[0];
  },
};
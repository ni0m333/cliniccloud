import { query } from '../db/pool.js';

const doctorFields = `
  d.id,
  d.user_id AS "userId",
  u.full_name AS "fullName",
  u.email,
  u.phone,
  d.specialty_id AS "specialtyId",
  s.name AS "specialtyName",
  s.slug AS "specialtySlug",
  d.license_number AS "licenseNumber",
  d.bio,
  d.office,
  d.consultation_duration_minutes AS "consultationDurationMinutes",
  d.is_active AS "isActive",
  d.created_at AS "createdAt",
  d.updated_at AS "updatedAt"
`;

const doctorJoin = `
  FROM doctors d
  INNER JOIN users u ON u.id = d.user_id
  INNER JOIN specialties s ON s.id = d.specialty_id
`;

export const doctorRepository = {
  async create(doctor, client = { query }) {
    const result = await client.query(
      `INSERT INTO doctors (
        user_id,
        specialty_id,
        license_number,
        bio,
        office,
        consultation_duration_minutes
       ) VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        doctor.userId,
        doctor.specialtyId,
        doctor.licenseNumber,
        doctor.bio || null,
        doctor.office || null,
        doctor.consultationDurationMinutes || 30,
      ],
    );

    return result.rows[0];
  },

  async addAvailability(doctorId, availability, client = { query }) {
    for (const slot of availability) {
      await client.query(
        `INSERT INTO doctor_availability (doctor_id, weekday, start_time, end_time)
         VALUES ($1, $2, $3, $4)`,
        [doctorId, slot.weekday, slot.startTime, slot.endTime],
      );
    }
  },

  async findAll(filters = {}) {
    const values = [];
    const conditions = ['d.is_active = TRUE', 'u.is_active = TRUE', 's.is_active = TRUE'];

    if (filters.specialtyId) {
      values.push(filters.specialtyId);
      conditions.push(`d.specialty_id = $${values.length}`);
    }

    const result = await query(
      `SELECT ${doctorFields}
       ${doctorJoin}
       WHERE ${conditions.join(' AND ')}
       ORDER BY s.name ASC, u.full_name ASC`,
      values,
    );

    return result.rows;
  },

  async findById(id) {
    const result = await query(
      `SELECT ${doctorFields}
       ${doctorJoin}
       WHERE d.id = $1`,
      [id],
    );

    return result.rows[0] || null;
  },

  async findByUserId(userId) {
    const result = await query(
      `SELECT ${doctorFields}
       ${doctorJoin}
       WHERE d.user_id = $1`,
      [userId],
    );

    return result.rows[0] || null;
  },

  async findAvailabilityByWeekday(doctorId, weekday) {
    const result = await query(
      `SELECT
        id,
        doctor_id AS "doctorId",
        weekday,
        start_time AS "startTime",
        end_time AS "endTime",
        is_active AS "isActive"
       FROM doctor_availability
       WHERE doctor_id = $1 AND weekday = $2 AND is_active = TRUE
       ORDER BY start_time ASC`,
      [doctorId, weekday],
    );

    return result.rows;
  },
};
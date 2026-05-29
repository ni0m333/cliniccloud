import { query } from '../db/pool.js';

const specialtyFields = `
  id,
  name,
  slug,
  description,
  is_active AS "isActive",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

export const specialtyRepository = {
  async findAllActive() {
    const result = await query(
      `SELECT ${specialtyFields}
       FROM specialties
       WHERE is_active = TRUE
       ORDER BY name ASC`,
    );

    return result.rows;
  },

  async findById(id) {
    const result = await query(
      `SELECT ${specialtyFields}
       FROM specialties
       WHERE id = $1`,
      [id],
    );

    return result.rows[0] || null;
  },

  async create(specialty) {
    const result = await query(
      `INSERT INTO specialties (name, slug, description)
       VALUES ($1, $2, $3)
       RETURNING ${specialtyFields}`,
      [specialty.name, specialty.slug, specialty.description || null],
    );

    return result.rows[0];
  },
};
import { query } from '../db/pool.js';

const publicUserFields = `
  id,
  full_name AS "fullName",
  email,
  role,
  document_number AS "documentNumber",
  phone,
  address,
  is_active AS "isActive",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

export const userRepository = {
  async findByEmail(email) {
    const result = await query(
      `SELECT
        id,
        full_name AS "fullName",
        email,
        password_hash AS "passwordHash",
        role,
        document_number AS "documentNumber",
        phone,
        address,
        is_active AS "isActive"
       FROM users
       WHERE email = $1`,
      [email],
    );

    return result.rows[0] || null;
  },

  async findPublicById(id) {
    const result = await query(
      `SELECT ${publicUserFields}
       FROM users
       WHERE id = $1`,
      [id],
    );

    return result.rows[0] || null;
  },

  async create(user, client = { query }) {
    const result = await client.query(
      `INSERT INTO users (
        full_name,
        email,
        password_hash,
        role,
        document_number,
        phone,
        address
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${publicUserFields}`,
      [
        user.fullName,
        user.email,
        user.passwordHash,
        user.role,
        user.documentNumber || null,
        user.phone || null,
        user.address || null,
      ],
    );

    return result.rows[0];
  },
};
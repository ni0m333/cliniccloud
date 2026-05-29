import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

// Cloud Note:
// Un pool por proceso evita abrir una conexion nueva por cada request.
// En cloud esto reduce latencia y protege a PostgreSQL/RDS de picos innecesarios.
export const pool = new Pool({
  ...env.database,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error', error);
});

export const query = (text, params) => pool.query(text, params);

export const withTransaction = async (callback) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
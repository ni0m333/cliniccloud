import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const requiredDatabaseFields = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

const getDatabaseConfig = () => {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      // Cloud Note:
      // En Azure Database for PostgreSQL o Amazon RDS suele requerirse TLS.
      // En desarrollo local queda desactivado para simplificar Docker Compose.
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    };
  }

  const missingFields = requiredDatabaseFields.filter((field) => !process.env[field]);

  if (missingFields.length > 0) {
    throw new Error(`Missing database environment variables: ${missingFields.join(', ')}`);
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  };
};

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
  }

  return process.env.JWT_SECRET;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  database: getDatabaseConfig(),
  auth: {
    jwtSecret: getJwtSecret(),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
    adminRegistrationCode: process.env.ADMIN_REGISTRATION_CODE || null,
  },
  storage: {
    uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
    maxUploadSizeBytes: Number(process.env.MAX_UPLOAD_SIZE_BYTES || 5 * 1024 * 1024),
  },
};
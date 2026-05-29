-- ClinicCloud - PostgreSQL relational schema
-- Step 1: base de datos para clinica medica, especialidades, medicos,
-- turnos y archivos PDF del historial del paciente.
--
-- Cloud Note:
-- Usamos UUIDs como claves primarias para evitar IDs secuenciales predecibles
-- y facilitar escenarios distribuidos si la API escala horizontalmente en
-- AWS Elastic Beanstalk, ECS Fargate, Azure App Service o Azure Container Apps.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Funcion reutilizable para mantener updated_at sincronizado.
-- Cloud Note:
-- Los timestamps ayudan a auditoria y observabilidad cuando los eventos se
-- correlacionan con logs en CloudWatch, Azure Monitor o Application Insights.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'DOCTOR', 'PATIENT')),
  document_number VARCHAR(40),
  phone VARCHAR(40),
  address VARCHAR(180),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS specialties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_specialties_updated_at
BEFORE UPDATE ON specialties
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  specialty_id UUID NOT NULL REFERENCES specialties(id) ON DELETE RESTRICT,
  license_number VARCHAR(80) NOT NULL UNIQUE,
  bio TEXT,
  office VARCHAR(80),
  consultation_duration_minutes INTEGER NOT NULL DEFAULT 30
    CHECK (consultation_duration_minutes IN (15, 20, 30, 45, 60)),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_doctors_updated_at
BEFORE UPDATE ON doctors
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS doctor_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_availability_time_range CHECK (start_time < end_time),
  CONSTRAINT uq_doctor_weekday_range UNIQUE (doctor_id, weekday, start_time, end_time)
);

CREATE TRIGGER trg_doctor_availability_updated_at
BEFORE UPDATE ON doctor_availability
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
  specialty_id UUID NOT NULL REFERENCES specialties(id) ON DELETE RESTRICT,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  reason VARCHAR(180),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW')),
  patient_notes TEXT,
  doctor_notes TEXT,
  cancelled_by UUID REFERENCES users(id) ON DELETE SET NULL,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_appointment_time_range CHECK (start_time < end_time),
  CONSTRAINT uq_doctor_appointment_slot UNIQUE (doctor_id, appointment_date, start_time),
  CONSTRAINT uq_patient_appointment_slot UNIQUE (patient_id, appointment_date, start_time)
);

CREATE TRIGGER trg_appointments_updated_at
BEFORE UPDATE ON appointments
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS medical_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(160) NOT NULL,
  original_file_name VARCHAR(255) NOT NULL,
  stored_file_name VARCHAR(255) NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type VARCHAR(120) NOT NULL DEFAULT 'application/pdf',
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE'
    CHECK (status IN ('AVAILABLE', 'ARCHIVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Cloud Note:
  -- Guardamos metadata del PDF en PostgreSQL, pero no el binario. El archivo
  -- vive en almacenamiento externo: disco local en desarrollo, Azure Blob
  -- Storage o Amazon S3 en cloud. Esto evita inflar la base transaccional,
  -- permite lifecycle policies y mejora costos/escalabilidad.
  CONSTRAINT chk_medical_files_pdf_mime CHECK (mime_type = 'application/pdf')
);

CREATE TRIGGER trg_medical_files_updated_at
BEFORE UPDATE ON medical_files
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Indices orientados a las consultas principales del MVP.
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_specialties_active ON specialties(is_active);
CREATE INDEX IF NOT EXISTS idx_doctors_specialty_id ON doctors(specialty_id);
CREATE INDEX IF NOT EXISTS idx_doctors_user_id ON doctors(user_id);
CREATE INDEX IF NOT EXISTS idx_doctor_availability_doctor_weekday ON doctor_availability(doctor_id, weekday);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date ON appointments(doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_specialty_id ON appointments(specialty_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_medical_files_patient_id ON medical_files(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_files_appointment_id ON medical_files(appointment_id);

-- Datos iniciales para que el MVP tenga especialidades publicas en la landing.
INSERT INTO specialties (name, slug, description)
VALUES
  ('Traumatologia', 'traumatologia', 'Diagnostico y tratamiento de lesiones oseas, articulares y musculares.'),
  ('Kinesiologia', 'kinesiologia', 'Tratamientos de recuperacion funcional y movilidad.'),
  ('Rehabilitacion', 'rehabilitacion', 'Programas de recuperacion fisica posteriores a lesiones o cirugias.'),
  ('Deportologia', 'deportologia', 'Atencion medica orientada al rendimiento y lesiones deportivas.')
ON CONFLICT (slug) DO NOTHING;

-- Cloud Note:
-- Los horarios libres no se persisten como filas independientes. Se calculan
-- desde doctor_availability menos appointments reservados. Esto evita generar
-- miles de slots innecesarios y permite escalar la consulta por medico/fecha.
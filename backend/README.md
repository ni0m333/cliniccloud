# ClinicCloud Backend

Backend MVP construido con Node.js, Express y PostgreSQL.

## Estructura

```txt
src/
  app.js                  # Configuracion central de Express
  server.js               # Punto de entrada HTTP
  config/env.js           # Variables de entorno validadas
  db/pool.js              # Pool y transacciones PostgreSQL
  controllers/            # Traduce HTTP a casos de uso
  services/               # Reglas de aplicacion
  repositories/           # Acceso a datos SQL
  routes/                 # Define endpoints
  middlewares/            # Manejo transversal de errores, auth, uploads, etc.
  storage/                # Providers de almacenamiento de archivos
  utils/                  # Utilidades compartidas
```

## Endpoints activos en Paso 4

```txt
GET  /api/health
GET  /api/health/db
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
GET  /api/specialties
POST /api/specialties
GET  /api/doctors
POST /api/doctors
GET  /api/doctors/:doctorId/free-slots?date=YYYY-MM-DD
POST /api/appointments
GET  /api/appointments/my
GET  /api/doctor/agenda?date=YYYY-MM-DD
GET  /api/appointments
PATCH /api/appointments/:id/status
GET  /api/admin/dashboard
POST /api/appointments/:appointmentId/files
GET  /api/medical-files/my
GET  /api/medical-files
GET  /api/medical-files/:id/download
```

## Flujo principal

1. El paciente consulta especialidades.
2. El paciente filtra medicos por especialidad.
3. El sistema calcula horarios libres desde `doctor_availability` menos turnos reservados.
4. El paciente reserva un turno confirmado.
5. El medico ve su agenda del dia.
6. El medico adjunta un PDF al historial del paciente.

## Defensa cloud

- JWT evita sesiones en memoria, por lo que la API puede escalar en varias instancias.
- Los archivos PDF se guardan mediante `fileStorageService`, preparado para S3 o Azure Blob Storage.
- `withTransaction` protege operaciones atomicas como el alta de medicos.
- Los horarios libres se calculan bajo demanda y no se materializan como miles de filas innecesarias.
- `JWT_SECRET` debe moverse a AWS Secrets Manager o Azure Key Vault en produccion.
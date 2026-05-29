# ClinicCloud

MVP de sistema integral de turnos médicos inspirado visualmente en Centro Clinic, construido para defender arquitectura cloud en AWS y Azure.

## Documentacion del final

La documentacion academica esta en la carpeta `docs`:

```txt
docs/arquitectura-cloud.md   Documento principal para PDF
docs/guia-defensa-oral.md    Guia de exposicion y preguntas frecuentes
```
## Stack

```txt
Frontend: React + Vite + Tailwind CSS
Backend: Node.js + Express.js
Base de datos: PostgreSQL
Archivos: Multer + almacenamiento local desacoplado
Orquestación local: Docker Compose
```

## Levantar todo el entorno

Desde esta carpeta:

```bash
cp .env.example .env

docker compose up --build
```

También podés ejecutarlo sin copiar `.env`, porque `docker-compose.yml` incluye defaults locales.

URLs:

```txt
Frontend: http://localhost:5173
Backend:  http://localhost:4000/api/health
Postgres: localhost:5432
```

## Roles del MVP

```txt
Paciente: se registra desde el portal público y reserva turnos.
Médico: ve agenda y puede adjuntar PDFs desde los endpoints del backend.
Administrador: crea médicos, administra especialidades y consulta métricas.
```

Código admin local:

```txt
cliniccloud-admin-local
```

## Contenedores

```txt
cliniccloud-frontend  React/Vite + Tailwind
cliniccloud-backend   API REST Express stateless con JWT
cliniccloud-postgres  PostgreSQL 16 con schema inicial
```

Volúmenes:

```txt
cliniccloud_postgres_data     Datos relacionales
cliniccloud_backend_uploads   PDFs subidos por médicos
```

## Datos demo

Con el entorno levantado, podés cargar un administrador y un médico de Traumatología para probar reservas:

```powershell
.\scripts\seed-demo.ps1
```

Credenciales demo:

```txt
Admin:  admin@cliniccloud.local / Admin12345
Médico: medico.trauma@cliniccloud.local / Medico12345
```
## Reiniciar la base desde cero

PostgreSQL ejecuta `database/schema.sql` solo la primera vez que crea el volumen. Para borrar datos y recrear tablas:

```bash
docker compose down -v
docker compose up --build
```

## Defensa cloud

- `postgres` representa Azure Database for PostgreSQL o Amazon RDS.
- `backend` representa Azure App Service, Azure Container Apps, Elastic Beanstalk o ECS Fargate.
- `frontend` puede migrarse a Azure Static Web Apps, Azure Storage Static Website, Amazon S3 + CloudFront o AWS Amplify.
- `cliniccloud_backend_uploads` simula almacenamiento persistente; en cloud se reemplaza por Azure Blob Storage o Amazon S3.
- La API usa JWT stateless, por lo que puede escalar horizontalmente con varias réplicas detrás de un balanceador.
- La red Docker local representa una VNet/VPC privada donde la API puede comunicarse con la base sin exponerla públicamente.
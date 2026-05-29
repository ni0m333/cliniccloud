# ClinicCloud Frontend

Frontend MVP construido con React, Vite y Tailwind CSS.

## Ejecutar localmente

```bash
cp .env.example .env
npm install
npm run dev
```

La API esperada por defecto es:

```txt
http://localhost:4000/api
```

## Pantallas principales

```txt
Landing pública institucional
Portal de Paciente
Panel de Médico
Panel Administrativo
```

## Paso 5 implementado

- Landing pública inspirada en la estructura visual de Centro Clinic.
- Hero con foco en el paciente y CTA principal para sacar turno.
- Cards de Traumatología, Kinesiología, Rehabilitación y Deportología.
- Footer con horarios, contacto simulado y ubicación en San Martín, Mendoza.
- Paleta Tailwind médica basada en azules, celestes, blancos y grises claros.

## Paso 6 implementado

- Botón `Sacar Turno` conectado al portal de paciente mediante hash `#portal`.
- Login y registro de pacientes consumiendo `/auth/login` y `/auth/register`.
- Selección en cascada: especialidad -> médico -> fecha -> horarios libres.
- Reserva real de turnos contra `POST /appointments` con JWT.
- Panel lateral con turnos propios usando `GET /appointments/my`.

## Decisiones técnicas

- La landing no depende de sesión ni de llamadas iniciales a la API, por eso puede publicarse como contenido estático.
- El portal interno consume una API REST stateless con JWT, adecuada para escalar el backend en varias instancias.
- La selección en cascada evita consultar médicos y horarios hasta que el paciente elige los datos previos.
- Los estilos institucionales se centralizan en `tailwind.config.js` para mantener consistencia visual.

Cloud Note: en un despliegue cloud, este frontend puede publicarse como contenido estático en Azure Static Web Apps, Azure Storage Static Website, Amazon S3 + CloudFront o AWS Amplify.
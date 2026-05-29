import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { clinicAppointmentRouter } from './clinic-appointment.routes.js';
import { doctorRouter } from './doctor.routes.js';
import { medicalFileRouter } from './medical-file.routes.js';
import { specialtyRouter } from './specialty.routes.js';
import { systemRouter } from './system.routes.js';

export const apiRouter = Router();

apiRouter.use(systemRouter);
apiRouter.use(authRouter);
apiRouter.use(specialtyRouter);
apiRouter.use(doctorRouter);
apiRouter.use(clinicAppointmentRouter);
apiRouter.use(medicalFileRouter);

// Cloud Note:
// Las rutas de dominio se registran de forma modular. Esto permite evolucionar
// especialidades, medicos, turnos y archivos sin tocar app.js, favoreciendo
// mantenimiento y despliegues incrementales en AWS/Azure.
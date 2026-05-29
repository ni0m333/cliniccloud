import { Router } from 'express';
import { clinicAppointmentController } from '../controllers/clinic-appointment.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';

export const clinicAppointmentRouter = Router();

clinicAppointmentRouter.get('/doctors/:doctorId/free-slots', clinicAppointmentController.freeSlots);

clinicAppointmentRouter.post(
  '/appointments',
  authenticate,
  authorizeRoles('PATIENT'),
  clinicAppointmentController.reserve,
);

clinicAppointmentRouter.get(
  '/appointments/my',
  authenticate,
  authorizeRoles('PATIENT'),
  clinicAppointmentController.myAppointments,
);

clinicAppointmentRouter.get(
  '/doctor/agenda',
  authenticate,
  authorizeRoles('DOCTOR'),
  clinicAppointmentController.doctorAgenda,
);

clinicAppointmentRouter.get(
  '/appointments',
  authenticate,
  authorizeRoles('ADMIN'),
  clinicAppointmentController.list,
);

clinicAppointmentRouter.patch(
  '/appointments/:id/status',
  authenticate,
  authorizeRoles('ADMIN', 'DOCTOR'),
  clinicAppointmentController.updateStatus,
);

clinicAppointmentRouter.get(
  '/admin/dashboard',
  authenticate,
  authorizeRoles('ADMIN'),
  clinicAppointmentController.dashboard,
);
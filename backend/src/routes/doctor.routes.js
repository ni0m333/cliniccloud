import { Router } from 'express';
import { doctorController } from '../controllers/doctor.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';

export const doctorRouter = Router();

doctorRouter.get('/doctors', doctorController.list);
doctorRouter.post('/doctors', authenticate, authorizeRoles('ADMIN'), doctorController.create);
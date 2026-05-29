import { Router } from 'express';
import { specialtyController } from '../controllers/specialty.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';

export const specialtyRouter = Router();

specialtyRouter.get('/specialties', specialtyController.list);
specialtyRouter.post('/specialties', authenticate, authorizeRoles('ADMIN'), specialtyController.create);
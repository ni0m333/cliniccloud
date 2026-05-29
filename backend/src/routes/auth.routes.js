import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

export const authRouter = Router();

authRouter.post('/auth/register', authController.register);
authRouter.post('/auth/login', authController.login);
authRouter.get('/auth/me', authenticate, authController.me);
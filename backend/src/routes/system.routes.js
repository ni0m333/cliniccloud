import { Router } from 'express';
import { systemController } from '../controllers/system.controller.js';

export const systemRouter = Router();

systemRouter.get('/health', systemController.health);
systemRouter.get('/health/db', systemController.databaseHealth);

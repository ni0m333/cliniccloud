import { Router } from 'express';
import { medicalFileController } from '../controllers/medical-file.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { uploadMedicalPdf } from '../middlewares/upload.middleware.js';

export const medicalFileRouter = Router();

medicalFileRouter.post(
  '/appointments/:appointmentId/files',
  authenticate,
  authorizeRoles('DOCTOR'),
  uploadMedicalPdf,
  medicalFileController.upload,
);

medicalFileRouter.get(
  '/medical-files/my',
  authenticate,
  authorizeRoles('PATIENT'),
  medicalFileController.myFiles,
);

medicalFileRouter.get(
  '/medical-files',
  authenticate,
  authorizeRoles('ADMIN'),
  medicalFileController.list,
);

medicalFileRouter.get(
  '/medical-files/:id/download',
  authenticate,
  medicalFileController.download,
);
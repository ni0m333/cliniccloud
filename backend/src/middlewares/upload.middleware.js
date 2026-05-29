import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';

const upload = multer({
  // Cloud Note:
  // Multer recibe el multipart/form-data, pero la persistencia real queda
  // delegada a un storage provider. Asi podemos cambiar disco local por
  // Amazon S3 o Azure Blob Storage sin tocar los controladores.
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.storage.maxUploadSizeBytes,
  },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== 'application/pdf') {
      return callback(new AppError('Only PDF files are allowed', 400));
    }

    return callback(null, true);
  },
});

const uploadSinglePdf = (req, res, next) => {
  upload.single('file')(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('PDF file is too large', 400));
    }

    return next(error);
  });
};

export const uploadMedicalPdf = uploadSinglePdf;
export const uploadResultPdf = uploadSinglePdf;
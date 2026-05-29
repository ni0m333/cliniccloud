import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { apiRouter } from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

export const createApp = () => {
  const app = express();

  // Cloud Note:
  // Express queda configurado como API stateless. En el Paso 3 agregaremos JWT,
  // evitando sesiones en memoria para poder escalar horizontalmente en AWS/Azure.
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
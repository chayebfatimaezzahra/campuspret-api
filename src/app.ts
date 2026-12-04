import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { authRouter } from './routes/auth.ts';
import { itemsRouter } from './routes/items.ts';
import { loansRouter } from './routes/loans.ts';
import { meRouter } from './routes/me.ts';
import { errorHandler, notFoundHandler } from './middleware/error-handler.ts';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(','),
    exposedHeaders: ['Location'],
  }));
  app.use(express.json({ limit: '100kb' }));

  const api = express.Router();
  api.get('/health', (_req, res) => res.json({ status: 'ok' }));
  api.use('/auth', authRouter);
  api.use('/items', itemsRouter);
  api.use('/loans', loansRouter);
  api.use('/me', meRouter);
  app.use('/api/v1', api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
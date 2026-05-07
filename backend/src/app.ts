import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { createSessionMiddleware } from './config/session';
import { swaggerSpec } from './config/swagger';
import apiRouter from './routes';
import { bigintJsonMiddleware } from './middleware/bigintJson';
import { errorHandler } from './middleware/errorHandler';

/**
 * Builds the Express application (routes, session, Swagger, global error handling).
 */
export function createApp(): express.Application {
  const app = express();

  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '12mb' }));
  app.use(bigintJsonMiddleware);
  app.use(createSessionMiddleware());

  app.get('/', (_req, res) => {
    res.send('Hola LTI!');
  });

  app.use('/api', apiRouter);

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api/openapi.json', (_req, res) => {
    res.json(swaggerSpec);
  });

  app.use(errorHandler);

  return app;
}

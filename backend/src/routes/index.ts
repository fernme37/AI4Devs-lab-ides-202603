import { Router } from 'express';
import authRoutes from './auth.routes';
import candidateRoutes from './candidate.routes';

/**
 * Root API router mounted at `/api`.
 */
const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/candidates', candidateRoutes);

export default apiRouter;

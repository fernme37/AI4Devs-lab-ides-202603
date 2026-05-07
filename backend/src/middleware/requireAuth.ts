import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

/**
 * Ensures a session exists with `userId` before continuing to protected routes.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    next(new AppError('Authentication required.', 401, { code: 'UNAUTHORIZED' }));
    return;
  }
  next();
}

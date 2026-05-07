import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { loginSchema, registerSchema } from '../validators/auth.validator';
import { sessionUserIdBigInt } from '../utils/ids';

const authService = new AuthService();

/**
 * HTTP handlers for `/api/auth/*` (registration, login, logout, current user).
 */
export class AuthController {
  /** POST /api/auth/register */
  register = async (req: Request, res: Response): Promise<void> => {
    const body = registerSchema.parse(req.body);
    const user = await authService.register(body);
    res.status(201).json({ user });
  };

  /** POST /api/auth/login */
  login = async (req: Request, res: Response): Promise<void> => {
    const body = loginSchema.parse(req.body);
    const user = await authService.login(req, body);
    res.json({ user });
  };

  /** POST /api/auth/logout */
  logout = async (req: Request, res: Response): Promise<void> => {
    await authService.logout(req);
    res.status(204).send();
  };

  /** GET /api/auth/me */
  me = async (req: Request, res: Response): Promise<void> => {
    const userId = sessionUserIdBigInt(req.session.userId);
    const user = await authService.me(userId);
    res.json({ user });
  };
}

import bcrypt from 'bcryptjs';
import { Request } from 'express';
import { AppError } from '../errors/AppError';
import { UserRepository } from '../repositories/user.repository';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

const SALT_ROUNDS = 10;

/**
 * Handles registration, credential verification, and session lifecycle for users.
 */
export class AuthService {
  constructor(private readonly users = new UserRepository()) {}

  /**
   * Creates a new user account with a bcrypt password hash.
   */
  async register(input: RegisterInput): Promise<{ id: bigint; email: string; name: string | null }> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, { code: 'EMAIL_IN_USE' });
    }
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.users.create({
      email: input.email,
      name: input.name ?? null,
      passwordHash,
    });
    return { id: user.id, email: user.email, name: user.name };
  }

  /**
   * Validates credentials and writes the authenticated user id into the session.
   */
  async login(req: Request, input: LoginInput): Promise<{ id: bigint; email: string; name: string | null }> {
    const user = await this.users.findByEmail(input.email);
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password.', 401, { code: 'INVALID_CREDENTIALS' });
    }
    const match = await bcrypt.compare(input.password, user.passwordHash);
    if (!match) {
      throw new AppError('Invalid email or password.', 401, { code: 'INVALID_CREDENTIALS' });
    }
    req.session.userId = user.id.toString();
    return { id: user.id, email: user.email, name: user.name };
  }

  /**
   * Clears the server-side session and cookie.
   */
  logout(req: Request): Promise<void> {
    return new Promise((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) {
          reject(new AppError('Could not log out.', 500, { code: 'LOGOUT_FAILED', isOperational: false }));
          return;
        }
        resolve();
      });
    });
  }

  /**
   * Returns the current user profile (no password hash).
   */
  async me(userId: bigint): Promise<{ id: bigint; email: string; name: string | null }> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError('User not found.', 404, { code: 'NOT_FOUND' });
    }
    return { id: user.id, email: user.email, name: user.name };
  }
}

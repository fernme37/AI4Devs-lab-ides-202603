/**
 * Application error with an HTTP status and a client-safe message.
 */
export class AppError extends Error {
  /** Optional machine-readable code (e.g. for clients or logging). */
  readonly code?: string;

  readonly statusCode: number;

  /** When false, the message is safe to expose to API consumers. */
  readonly isOperational: boolean;

  constructor(message: string, statusCode = 400, options?: { code?: string; isOperational?: boolean }) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = options?.code;
    this.isOperational = options?.isOperational ?? true;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

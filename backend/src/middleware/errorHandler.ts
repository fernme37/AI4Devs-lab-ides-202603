import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/AppError';

/**
 * Maps validation failures to a structured 400 payload.
 */
function formatZodError(err: ZodError): { message: string; fields: Record<string, string[]> } {
  const fields: Record<string, string[]> = {};
  for (const issue of err.issues) {
    const path = issue.path.join('.') || '_root';
    if (!fields[path]) {
      fields[path] = [];
    }
    fields[path].push(issue.message);
  }
  return { message: 'Validation failed.', fields };
}

/**
 * Central Express error handler: maps known errors to HTTP responses with safe messages.
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    const body = formatZodError(err);
    res.status(400).json({ error: body.message, code: 'VALIDATION_ERROR', fields: body.fields });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'A record with this unique value already exists.', code: 'CONFLICT' });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Record not found.', code: 'NOT_FOUND' });
      return;
    }
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'An unexpected error occurred.', code: 'INTERNAL_ERROR' });
}

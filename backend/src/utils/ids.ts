import { AppError } from '../errors/AppError';

/**
 * Parses a route path segment into a non-negative `bigint` id, or throws {@link AppError} (400).
 */
export function parseBigIntId(raw: string | undefined, label = 'id'): bigint {
  if (raw === undefined || raw.trim() === '') {
    throw new AppError(`Invalid ${label}.`, 400, { code: 'INVALID_ID' });
  }
  try {
    const value = BigInt(raw);
    if (value < BigInt(0)) {
      throw new Error('negative');
    }
    return value;
  } catch {
    throw new AppError(`Invalid ${label}.`, 400, { code: 'INVALID_ID' });
  }
}

/**
 * Reads the authenticated user id from the session as `bigint`.
 */
export function sessionUserIdBigInt(sessionUserId: string | undefined): bigint {
  return parseBigIntId(sessionUserId, 'session user');
}

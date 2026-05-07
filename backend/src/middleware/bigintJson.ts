import { Request, Response, NextFunction } from 'express';

/**
 * Patches `res.json` so `bigint` values (e.g. Prisma BigInt ids) serialize as decimal strings.
 */
export function bigintJsonMiddleware(_req: Request, res: Response, next: NextFunction): void {
  const originalJson = res.json.bind(res);
  res.json = function jsonWithBigInt(body: unknown) {
    return originalJson(
      JSON.parse(JSON.stringify(body, (_key, value) => (typeof value === 'bigint' ? value.toString() : value))),
    );
  };
  next();
}

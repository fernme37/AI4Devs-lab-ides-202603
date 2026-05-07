import 'express-session';

/**
 * Augments express-session so `req.session` can store the authenticated user id.
 */
declare module 'express-session' {
  interface SessionData {
    /** String form of {@link import('@prisma/client').User.id} (BigInt). */
    userId?: string;
  }
}

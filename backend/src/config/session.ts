import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { Pool } from 'pg';

const PgSession = connectPgSimple(session);

const cookieSettings = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 1000 * 60 * 60 * 24 * 7,
  sameSite: 'lax' as const,
};

/**
 * Builds session middleware. Uses an in-memory store when `NODE_ENV === 'test'` so Jest does not
 * require the `user_session` table or leave `pg` pools open; otherwise uses PostgreSQL via `connect-pg-simple`.
 */
export function createSessionMiddleware(): ReturnType<typeof session> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET must be set in the environment and be at least 16 characters long.');
  }

  if (process.env.NODE_ENV === 'test') {
    return session({
      secret,
      resave: false,
      saveUninitialized: false,
      cookie: cookieSettings,
      name: 'sid',
    });
  }

  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD ?? '';
  const host = process.env.DB_HOST ?? 'localhost';
  const port = process.env.DB_PORT ?? '5432';
  const database = process.env.DB_NAME;
  if (!user || !database) {
    throw new Error('DB_USER and DB_NAME must be set for the session store connection.');
  }

  const connectionString = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
  const pool = new Pool({ connectionString });

  return session({
    store: new PgSession({
      pool,
      createTableIfMissing: true,
      tableName: 'user_session',
    }),
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: cookieSettings,
    name: 'sid',
  });
}

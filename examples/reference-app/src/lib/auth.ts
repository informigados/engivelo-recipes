import { betterAuth } from 'better-auth';
import type { Pool } from 'pg';
import { readConfig } from './config.ts';
import { getPool } from './database.ts';

export function createAuth(pool: Pool, config: ReturnType<typeof readConfig>, allowRegistration = false) {
  return betterAuth({
    database: pool,
    baseURL: config.origin,
    secret: config.authSecret,
    emailAndPassword: { enabled: true, disableSignUp: !allowRegistration, autoSignIn: false },
    session: { cookieCache: { enabled: false } },
    logger: {
      log: (level) => console.error(`Authentication library reported ${level}.`),
      level: 'error',
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  auth ??= createAuth(getPool(), readConfig(process.env));
  return auth;
}

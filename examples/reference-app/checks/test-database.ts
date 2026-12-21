import { randomBytes, randomUUID } from 'node:crypto';
import { readConfig } from '../src/lib/config.ts';
import { createPool } from '../src/lib/database.ts';

export type TestDatabase = ReturnType<typeof createPool>;
export type FixtureConfig = ReturnType<typeof readConfig>;

export async function withTestDatabase(
  run: (pool: TestDatabase, config: FixtureConfig) => Promise<void>,
  origin = 'http://127.0.0.1:3000',
) {
  const maintenance = URL.parse(process.env.TEST_DATABASE_URL ?? '');
  if (!maintenance || !['postgres:', 'postgresql:'].includes(maintenance.protocol)
    || maintenance.hostname !== '127.0.0.1' || maintenance.pathname !== '/postgres'
    || maintenance.search || maintenance.hash) {
    throw new Error('Set TEST_DATABASE_URL to the postgres database of a disposable PostgreSQL instance at 127.0.0.1.');
  }
  const admin = createPool(maintenance.href);
  const name = `recipes_test_${randomUUID().replaceAll('-', '')}`;
  try {
    await admin.query(`CREATE DATABASE "${name}"`);
    maintenance.pathname = `/${name}`;
    const pool = createPool(maintenance.href);
    try {
      const config = readConfig({
        APP_ORIGIN: origin,
        DATABASE_URL: maintenance.href,
        BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
      });
      await run(pool, config);
    } finally {
      await pool.end();
      await admin.query(`DROP DATABASE "${name}"`);
    }
  } finally {
    await admin.end();
  }
}

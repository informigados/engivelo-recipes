import { randomBytes } from 'node:crypto';
import { expect } from 'vitest';
import { migrateDatabase } from '../../src/lib/migrations.ts';
import { seedUser } from '../../src/lib/setup.ts';
import { launchApp } from '../server.ts';
import { withTestDatabase } from '../test-database.ts';
import type { FixtureConfig, TestDatabase } from '../test-database.ts';
const userEmail = 'member@example.test';

export type RequestApp = (path: string, init?: RequestInit) => Promise<Response>;

export async function withApplication(run: (fixture: {
  pool: TestDatabase;
  config: FixtureConfig;
  memberId: string;
  memberCookie: string;
  request: RequestApp;
  output: () => string;
}) => Promise<void>, { syntheticWebhook = false } = {}) {
  await withTestDatabase(async (pool, config) => {
    await migrateDatabase(pool);
    const password = randomBytes(18).toString('base64url');
    const memberId = await seedUser(pool, config, userEmail, password);
    const app = launchApp({
      APP_ORIGIN: config.origin,
      DATABASE_URL: config.databaseUrl,
      BETTER_AUTH_SECRET: config.authSecret,
      ENABLE_SYNTHETIC_WEBHOOK: syntheticWebhook ? '1' : '',
    });
    try {
      const request: RequestApp = (path, init) => {
        if (!app.origin) throw new Error('Next.js has not announced a listen address.');
        const headers = new Headers(init?.headers);
        if (!headers.has('Origin')) headers.set('Origin', config.origin);
        return fetch(`${app.origin}${path}`, { ...init, headers, signal: AbortSignal.timeout(5000) });
      };
      await expect.poll(async () => (await request('/api/health')).status, { timeout: 8000 }).toBe(200);
      const memberCookie = await signIn(request, userEmail, password);
      await run({ pool, config, memberId, memberCookie, request, output: () => app.output });
    } finally {
      await app.stop();
    }
  });
}

export async function signIn(request: RequestApp, email: string, password: string) {
  const response = await request('/api/auth/sign-in/email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(response.status).toBe(200);
  const cookie = response.headers.getSetCookie().find((value) => value.startsWith('better-auth.session_token='));
  if (!cookie) throw new Error('Better Auth did not set a session cookie.');
  expect(cookie).toMatch(/; HttpOnly(?:;|$)/i);
  return cookie.split(';', 1)[0] ?? '';
}

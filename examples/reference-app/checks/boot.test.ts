import { setTimeout as delay } from 'node:timers/promises';
import { randomBytes } from 'node:crypto';
import { expect, it } from 'vitest';
import { readConfig } from '../src/lib/config.ts';
import { launchApp } from './server.ts';

const bootEnv = {
  DATABASE_URL: 'postgresql://127.0.0.1:1/unused',
  BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
};

it('accepts canonical HTTPS and HTTP loopback origins', () => {
  expect(readConfig({ ...bootEnv, APP_ORIGIN: 'https://app.example.test' }).origin).toBe('https://app.example.test');
  expect(readConfig({ ...bootEnv, APP_ORIGIN: 'http://127.0.0.1:3000' }).origin).toBe('http://127.0.0.1:3000');
  expect(() => readConfig({ APP_ORIGIN: 'http://app.example.test' })).toThrow('Invalid configuration: APP_ORIGIN');
  expect(() => readConfig({ APP_ORIGIN: 'https://app.example.test/path' })).toThrow('Invalid configuration: APP_ORIGIN');
});

it('fails Next.js startup when a required variable is missing or invalid without logging its value', async () => {
  const validEnv = { ...bootEnv, APP_ORIGIN: 'http://127.0.0.1:3000' };
  const cases = [
    { env: { APP_ORIGIN: '' }, message: 'Missing configuration: APP_ORIGIN' },
    { env: { APP_ORIGIN: 'https://user:synthetic-marker@localhost' }, message: 'Invalid configuration: APP_ORIGIN' },
    { env: { DATABASE_URL: 'https://synthetic-marker@localhost' }, message: 'Invalid configuration: DATABASE_URL' },
    { env: { BETTER_AUTH_SECRET: 'synthetic-marker' }, message: 'Invalid configuration: BETTER_AUTH_SECRET' },
  ];
  for (const { env, message } of cases) {
    const server = launchApp({ ...validEnv, ...env });
    try {
      const exit = await Promise.race([server.exited, delay(8000, 'timeout', { ref: false })]);
      expect(exit, server.output).toBe(1);
      expect(server.output).toContain(message);
      expect(server.output).not.toContain('synthetic-marker');
    } finally {
      await server.stop();
    }
  }
}, 35_000);

it('serves the health route after boot with valid configuration', async () => {
  const server = launchApp({ ...bootEnv, APP_ORIGIN: 'http://127.0.0.1:3000' });
  try {
    await expect.poll(async () => {
      if (!server.origin) return undefined;
      const response = await fetch(`${server.origin}/api/health`, { signal: AbortSignal.timeout(1000) });
      return { status: response.status, body: await response.json() };
    }, { timeout: 9000 }).toEqual({ status: 200, body: { status: 'ok' } });
  } finally {
    await server.stop();
  }
}, 12_000);

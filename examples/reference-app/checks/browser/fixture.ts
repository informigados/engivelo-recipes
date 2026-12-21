import { randomBytes } from 'node:crypto';
import { expect, test as base } from '@playwright/test';
import type { Page } from '@playwright/test';
import { migrateDatabase } from '../../src/lib/migrations.ts';
import { demoTenants, seedTenant, seedUser } from '../../src/lib/setup.ts';
import { findLoopbackPort, launchApp } from '../server.ts';
import { withTestDatabase } from '../test-database.ts';
import type { TestDatabase } from '../test-database.ts';

type BrowserApp = { origin: string; email: string; password: string; pool: TestDatabase };

export const test = base.extend<{ app: BrowserApp }>({
  app: async ({}, use) => {
    const port = await findLoopbackPort();
    const origin = `http://127.0.0.1:${port}`;
    await withTestDatabase(async (pool, config) => {
      await migrateDatabase(pool);
      const email = 'browser@example.test';
      const password = randomBytes(24).toString('base64url');
      const user = await seedUser(pool, config, email, password);
      await seedTenant(pool, demoTenants.alpha, user);

      const app = launchApp({
        APP_ORIGIN: config.origin,
        DATABASE_URL: config.databaseUrl,
        BETTER_AUTH_SECRET: config.authSecret,
        ENABLE_SYNTHETIC_WEBHOOK: '',
      }, port);
      try {
        await expect.poll(async () => {
          try {
            return (await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(1000) })).status;
          } catch {
            return undefined;
          }
        }, { timeout: 10_000, message: 'Next.js must serve requests on the fixture origin' }).toBe(200);
        await use({ origin, email, password, pool });
      } finally {
        await app.stop();
      }
    }, origin);
  },
});

export async function openTaskForm(page: Page, app: BrowserApp) {
  await page.goto(app.origin);
  await page.getByLabel('Email').fill(app.email);
  await page.getByLabel('Password').fill(app.password);
  await page.getByRole('button', { name: 'Sign in' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible();
  await page.getByRole('link', { name: 'Alpha project' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Create a task' })).toBeVisible();
}

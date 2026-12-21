import { expect } from '@playwright/test';
import { openTaskForm, test } from './fixture.ts';

test('serves the production health contract and the signed-in project workspace', async ({ page, request, app }) => {
  const health = await request.get(`${app.origin}/api/health`);
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: 'ok' });

  await openTaskForm(page, app);
  await expect(page.getByRole('form', { name: 'Create a task' })).toBeVisible();
});

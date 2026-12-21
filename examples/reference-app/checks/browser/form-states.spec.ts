import { expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { openTaskForm, test } from './fixture.ts';

function contrast(locator: Locator, usesOwnBackground: boolean) {
  return locator.evaluate((element, localBackground) => {
    function luminance(color: string) {
      const rgb = (color.match(/\d+(?:\.\d+)?/gu) ?? []).slice(0, 3).map((value) => {
        const channel = Number(value) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      if (rgb.length !== 3) throw new Error('Expected computed RGB values.');
      const [red = 0, green = 0, blue = 0] = rgb;
      return red * 0.2126 + green * 0.7152 + blue * 0.0722;
    }

    const foreground = luminance(getComputedStyle(element).color);
    const background = luminance(getComputedStyle(localBackground ? element : document.body).backgroundColor);
    return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
  }, usesOwnBackground);
}

test('returns focus on field error and announces pending and persisted success', async ({ page, app }) => {
  await page.setViewportSize({ width: 375, height: 750 });
  await openTaskForm(page, app);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

  const form = page.getByRole('form', { name: 'Create a task' });
  const field = form.getByRole('textbox', { name: 'Task title' });
  await field.focus();
  await page.keyboard.press('Tab');
  const button = form.getByRole('button', { name: 'Create task' });
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-width', '3px');
  expect(await contrast(button, true)).toBeGreaterThanOrEqual(4.5);
  await page.keyboard.press('Enter');

  const error = form.getByRole('alert');
  await expect(error).toHaveText('Enter a title of 1–120 characters on a single line.');
  expect(await contrast(error, false)).toBeGreaterThanOrEqual(4.5);
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Up to 120 characters. Enter a title of 1–120 characters on a single line.');
  expect((await app.pool.query('SELECT id FROM project_task')).rowCount).toBe(0);

  const { promise, resolve } = Promise.withResolvers<undefined>();
  await page.route('**/api/tenants/*/projects/*/tasks', async (route) => {
    await promise;
    await route.continue();
  }, { times: 1 });
  try {
    await field.fill('Keyboard workflow');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(form.getByRole('status')).toHaveText('Saving task…');
    await expect(form.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    await page.keyboard.press('Enter');
  } finally {
    resolve(undefined);
  }
  await expect(form.getByRole('status')).toHaveText('Task created: Keyboard workflow');
  await expect(field).toHaveValue('');
  await expect(error).toBeEmpty();
  const saved = await app.pool.query('SELECT title, status FROM project_task');
  expect(saved.rows).toEqual([{ title: 'Keyboard workflow', status: 'open' }]);

  await page.context().clearCookies();
  await field.fill('Keep this draft');
  await field.press('Enter');
  await expect(error).toHaveText('Your session expired. Sign in again from Projects.');
  await expect(field).toHaveValue('Keep this draft');
  expect((await app.pool.query('SELECT id FROM project_task')).rowCount).toBe(1);
});

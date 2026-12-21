import { expect, it } from 'vitest';
import { demoTenants } from '../../src/lib/setup.ts';
import { withApplication } from './fixture.ts';

it('writes a structured outcome without cookies, tokens, passwords, or request bodies', async () => {
  await withApplication(async ({ request, memberCookie, output }) => {
    const { tenantId, projectId } = demoTenants.alpha;
    const response = await request(`/api/tenants/${tenantId}/projects/${projectId}/tasks`, {
      method: 'POST',
      headers: {
        Cookie: `${memberCookie}; fixture=synthetic-cookie-value`,
        Authorization: 'Bearer synthetic-token-value',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'synthetic-body-value', password: 'synthetic-password-value' }),
    });
    expect(response.status).toBe(422);
    await expect.poll(() => output()).toContain('"event":"task.submit"');
    const entry = output().split(/\r?\n/u).find((line) => line.includes('"event":"task.submit"'));
    expect(JSON.parse(entry ?? '{}')).toEqual({
      time: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/u), level: 'warn', event: 'task.submit', status: 422,
    });
    for (const sensitive of [
      memberCookie, 'synthetic-cookie-value', 'synthetic-token-value', 'synthetic-body-value', 'synthetic-password-value',
    ]) {
      expect(output()).not.toContain(sensitive);
    }
  });
});

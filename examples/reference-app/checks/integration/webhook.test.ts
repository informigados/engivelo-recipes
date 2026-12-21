import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { demoTenants, seedTenant } from '../../src/lib/setup.ts';
import { withApplication } from './fixture.ts';

const path = '/api/synthetic/webhook';

it('keeps the synthetic endpoint disabled by default', async () => {
  await withApplication(async ({ request }) => {
    expect((await request(path, { method: 'POST' })).status).toBe(404);
  });
});

it('grants credits once under concurrent retry and rejects invalid or conflicting events', async () => {
  await withApplication(async ({ request, pool, memberId }) => {
    const { alpha } = demoTenants;
    await seedTenant(pool, alpha, memberId);
    const event = { id: randomUUID(), type: 'credits.granted', tenantId: alpha.tenantId, credits: 3 };
    const send = (payload: object) => request(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    expect((await send({ ...event, credits: 0 })).status).toBe(422);
    expect((await send({ ...event, cardNumber: 'synthetic-marker' })).status).toBe(422);
    expect((await send({ ...event, tenantId: randomUUID() })).status).toBe(404);

    const responses = await Promise.all(Array.from({ length: 4 }, () => send(event)));
    expect(responses.map((response) => response.status)).toEqual([200, 200, 200, 200]);
    const bodies = await Promise.all(responses.map((response) => response.json() as Promise<{ status: string }>));
    expect(bodies.map(({ status }) => status).sort()).toEqual(['applied', 'duplicate', 'duplicate', 'duplicate']);
    expect((await send({ ...event, credits: 10 })).status).toBe(409);
    expect((await send({ ...event, id: randomUUID(), credits: 2 })).status).toBe(200);
    expect((await pool.query('SELECT id FROM synthetic_credit_event')).rowCount).toBe(2);
    expect((await pool.query('SELECT credits FROM synthetic_credit_balance WHERE tenant_id = $1', [alpha.tenantId])).rows)
      .toEqual([{ credits: '5' }]);
  }, { syntheticWebhook: true });
});

import { expect, it } from 'vitest';
import { demoTenants, seedTenant } from '../../src/lib/setup.ts';
import { withApplication } from './fixture.ts';

it('rejects malformed or unauthorized requests and persists only the validated task', async () => {
  await withApplication(async ({ pool, memberId, memberCookie, request }) => {
    const { alpha, beta } = demoTenants;
    await seedTenant(pool, alpha, memberId);
    await pool.query('INSERT INTO tenant (id, name) VALUES ($1, $2)', [beta.tenantId, beta.name]);
    await pool.query('INSERT INTO project (tenant_id, id, name) VALUES ($1, $2, $3)', [beta.tenantId, beta.projectId, beta.name]);

    const url = (tenant: string, project: string) => `/api/tenants/${tenant}/projects/${project}/tasks`;
    const endpoint = url(alpha.tenantId, alpha.projectId);
    const valid = JSON.stringify({ title: '  Confirm receipt  ' });
    const post = (body: string, headers?: Record<string, string>, path = endpoint) => request(path, {
      method: 'POST',
      body,
      headers: { Cookie: memberCookie, 'Content-Type': 'application/json', ...headers },
    });

    expect((await request(endpoint, { method: 'POST' })).status).toBe(401);
    expect((await post(valid, { Origin: 'https://other.example.test' })).status).toBe(403);
    expect((await post(valid, { 'Content-Type': 'text/plain' })).status).toBe(415);
    expect((await post('{')).status).toBe(400);
    expect((await post(' '.repeat(4097))).status).toBe(413);
    const streamed = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4097));
        controller.close();
      },
    });
    const streamingRequest: RequestInit & { duplex: 'half' } = {
      method: 'POST',
      body: streamed,
      headers: { Cookie: memberCookie, 'Content-Type': 'application/json' },
      duplex: 'half',
    };
    const streamedResponse = await request(endpoint, streamingRequest);
    expect(streamedResponse.status).toBe(413);
    for (const payload of [
      { title: '   ' }, { title: 'a'.repeat(121) }, { title: 'a\u0000b' },
      { title: 'Include a fake tenant', tenantId: beta.tenantId }, { title: 42 },
    ]) {
      const response = await post(JSON.stringify(payload));
      expect(response.status).toBe(422);
      expect(await response.json()).toMatchObject({ error: 'invalid_task', fields: { title: expect.any(String) } });
    }
    for (const path of [url(beta.tenantId, beta.projectId), url(alpha.tenantId, beta.projectId), url(beta.tenantId, alpha.projectId)]) {
      const response = await post(valid, undefined, path);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: 'not_found' });
    }
    expect((await pool.query('SELECT id FROM project_task')).rowCount).toBe(0);
    const accepted = await post(valid);
    expect(accepted.status).toBe(201);
    const row = await pool.query('SELECT id, tenant_id, project_id, title FROM project_task');
    expect(row.rows).toEqual([{
      id: expect.any(String), tenant_id: alpha.tenantId, project_id: alpha.projectId, title: 'Confirm receipt',
    }]);
    expect(await accepted.json()).toEqual({ id: row.rows[0]?.id, title: 'Confirm receipt', status: 'open' });
  });
});

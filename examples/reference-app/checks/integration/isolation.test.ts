import { randomBytes, randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { demoTenants, seedTenant, seedUser } from '../../src/lib/setup.ts';
import { signIn, withApplication } from './fixture.ts';

it('binds project detail to both the session membership and the tenant in the path', async () => {
  await withApplication(async ({ pool, config, memberId, memberCookie, request }) => {
    const { alpha, beta } = demoTenants;
    const email = 'other-member@example.test';
    const password = randomBytes(18).toString('base64url');
    const otherMember = await seedUser(pool, config, email, password);
    await seedTenant(pool, alpha, memberId);
    await seedTenant(pool, beta, otherMember);

    const path = (tenant: string, project: string) => `/api/tenants/${tenant}/projects/${project}`;
    const headers = { Cookie: memberCookie };
    const response = await request(path(alpha.tenantId, alpha.projectId), { headers });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: alpha.projectId, name: 'Alpha project' });
    expect((await request(path(alpha.tenantId, alpha.projectId))).status).toBe(401);

    for (const [tenantId, projectId] of [
      [beta.tenantId, beta.projectId], [alpha.tenantId, beta.projectId],
      [beta.tenantId, alpha.projectId], [alpha.tenantId, randomUUID()],
      [alpha.tenantId, 'malformed-id'],
    ] as const) {
      const rejected = await request(path(tenantId, projectId), { headers });
      expect(rejected.status).toBe(404);
      expect(await rejected.json()).toEqual({ error: 'not_found' });
    }

    const otherCookie = await signIn(request, email, password);
    const legitimate = await request(path(beta.tenantId, beta.projectId), { headers: { Cookie: otherCookie } });
    expect(legitimate.status).toBe(200);
    expect(await legitimate.json()).toEqual({ id: beta.projectId, name: 'Beta project' });
  });
});

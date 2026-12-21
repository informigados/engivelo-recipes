import type { Pool } from 'pg';
import { createAuth } from './auth.ts';
import type { readConfig } from './config.ts';

export async function seedUser(pool: Pool, config: ReturnType<typeof readConfig>, email: string, password: string) {
  const existing = await pool.query<{ id: string }>('SELECT id FROM "user" WHERE email = $1', [email]);
  if (existing.rows[0]) return existing.rows[0].id;
  const { user } = await createAuth(pool, config, true).api.signUpEmail({
    body: { name: email.split('@')[0] ?? 'Demo', email, password },
  });
  return user.id;
}

export const demoTenants = {
  alpha: { tenantId: 'a0000000-0000-4000-8000-000000000001', projectId: 'a0000000-0000-4000-8000-000000000002', name: 'Alpha' },
  beta: { tenantId: 'b0000000-0000-4000-8000-000000000001', projectId: 'b0000000-0000-4000-8000-000000000002', name: 'Beta' },
} as const;

export async function seedTenant(pool: Pool, tenant: typeof demoTenants[keyof typeof demoTenants], userId: string) {
  await pool.query('INSERT INTO tenant (id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING', [tenant.tenantId, tenant.name]);
  await pool.query('INSERT INTO tenant_member (tenant_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [tenant.tenantId, userId]);
  await pool.query('INSERT INTO project (tenant_id, id, name) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [
    tenant.tenantId, tenant.projectId, `${tenant.name} project`,
  ]);
}

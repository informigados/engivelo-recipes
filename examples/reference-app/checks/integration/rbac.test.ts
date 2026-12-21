import { randomBytes } from 'node:crypto';
import { expect, it } from 'vitest';
import { seedUser } from '../../src/lib/setup.ts';
import { signIn, withApplication } from './fixture.ts';

it('allows only a server-assigned administrator to list users', async () => {
  await withApplication(async ({ pool, config, memberId, memberCookie, request }) => {
    const path = '/api/admin/users';
    expect((await request(path)).status).toBe(401);
    const member = await request(path, { headers: { Cookie: memberCookie, 'X-Role': 'admin' } });
    expect(member.status).toBe(403);
    expect(await member.json()).toEqual({ error: 'forbidden' });

    const password = randomBytes(18).toString('base64url');
    const email = 'admin@example.test';
    const admin = await seedUser(pool, config, email, password);
    await pool.query('INSERT INTO app_admin (user_id) VALUES ($1)', [admin]);
    const cookie = await signIn(request, email, password);
    const allowed = await request(path, { headers: { Cookie: cookie } });
    expect(allowed.status).toBe(200);
    expect(await allowed.json()).toEqual({ users: [admin, memberId].sort().map((id) => ({ id })) });
    await pool.query('DELETE FROM app_admin WHERE user_id = $1', [admin]);
    expect((await request(path, { headers: { Cookie: cookie } })).status).toBe(403);
  });
});

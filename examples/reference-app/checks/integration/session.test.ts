import { expect, it } from 'vitest';
import { withApplication } from './fixture.ts';

it('requires a session and revokes the persisted session on logout', async () => {
  await withApplication(async ({ request, pool, memberId, memberCookie }) => {
    const anonymous = await request('/api/me');
    expect(anonymous.status).toBe(401);
    expect(await anonymous.json()).toEqual({ error: 'authentication_required' });

    const headers = { Cookie: memberCookie };
    const signedIn = await request('/api/me', { headers });
    expect(signedIn.status).toBe(200);
    expect(await signedIn.json()).toEqual({ id: memberId });

    const signedOut = await request('/api/auth/sign-out', { method: 'POST', headers });
    expect(signedOut.status).toBe(200);
    expect((await request('/api/me', { headers })).status).toBe(401);
    expect((await pool.query('SELECT id FROM session WHERE "userId" = $1', [memberId])).rowCount).toBe(0);
  });
});

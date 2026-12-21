import { getPool } from '../../../../lib/database.ts';
import { actorId, json } from '../../../../lib/http.ts';

export async function GET(request: Request) {
  const id = await actorId(request);
  if (!id) return json({ error: 'authentication_required' }, 401);

  const { rows } = await getPool().query<{ id: string }>(`
    SELECT target.id
    FROM "user" AS target
    WHERE EXISTS (SELECT 1 FROM app_admin WHERE user_id = $1)
    ORDER BY target.id COLLATE "C" LIMIT 50
  `, [id]);
  if (rows.length === 0) return json({ error: 'forbidden' }, 403);
  return json({ users: rows });
}

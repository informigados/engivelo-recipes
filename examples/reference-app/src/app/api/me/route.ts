import { actorId, json } from '../../../lib/http.ts';

export async function GET(request: Request) {
  const id = await actorId(request);
  if (!id) return json({ error: 'authentication_required' }, 401);
  return json({ id });
}

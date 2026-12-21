import { actorId, json } from '../../../../../../lib/http.ts';
import { findProject, validProjectIds } from '../../../../../../lib/projects.ts';

export async function GET(request: Request, context: RouteContext<'/api/tenants/[tenantId]/projects/[projectId]'>) {
  const userId = await actorId(request);
  if (!userId) return json({ error: 'authentication_required' }, 401);
  const { tenantId, projectId } = await context.params;
  if (!validProjectIds(tenantId, projectId)) return json({ error: 'not_found' }, 404);

  const project = await findProject(userId, tenantId, projectId);
  return project ? json(project) : json({ error: 'not_found' }, 404);
}

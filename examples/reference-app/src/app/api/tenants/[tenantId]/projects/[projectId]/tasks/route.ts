import { readConfig } from '../../../../../../../lib/config.ts';
import { actorId, json } from '../../../../../../../lib/http.ts';
import { createProjectTask, validProjectIds } from '../../../../../../../lib/projects.ts';
import { readTask } from '../../../../../../../lib/task-input.ts';
import { logTaskOutcome } from '../../../../../../../lib/safe-log.ts';

async function submit(
  request: Request,
  context: RouteContext<'/api/tenants/[tenantId]/projects/[projectId]/tasks'>,
) {
  const userId = await actorId(request);
  if (!userId) return json({ error: 'authentication_required' }, 401);
  if (request.headers.get('Origin') !== readConfig(process.env).origin) {
    return json({ error: 'forbidden_origin' }, 403);
  }
  const { tenantId, projectId } = await context.params;
  if (!validProjectIds(tenantId, projectId)) return json({ error: 'not_found' }, 404);
  const task = await readTask(request);
  if (task instanceof Response) return task;

  const created = await createProjectTask(userId, tenantId, projectId, task.title);
  return created ? json(created, 201) : json({ error: 'not_found' }, 404);
}

export async function POST(
  request: Request,
  context: RouteContext<'/api/tenants/[tenantId]/projects/[projectId]/tasks'>,
) {
  let response: Response;
  try {
    response = await submit(request, context);
  } catch {
    response = json({ error: 'task_unavailable' }, 500);
  }
  logTaskOutcome({ status: response.status });
  return response;
}

import { getPool } from './database.ts';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

export function validProjectIds(tenantId: string, projectId: string) {
  return uuid.test(tenantId) && uuid.test(projectId);
}

export async function findProject(userId: string, tenantId: string, projectId: string) {
  const { rows } = await getPool().query<{ id: string; name: string }>(`
    SELECT p.id, p.name
    FROM project AS p
    JOIN tenant_member AS membership ON membership.tenant_id = p.tenant_id
    WHERE membership.user_id = $1 AND p.tenant_id = $2 AND p.id = $3
  `, [userId, tenantId, projectId]);
  return rows[0];
}

export async function listProjects(userId: string) {
  const { rows } = await getPool().query<{ tenant_id: string; id: string; name: string }>(`
    SELECT p.tenant_id, p.id, p.name
    FROM project AS p
    JOIN tenant_member AS membership ON membership.tenant_id = p.tenant_id
    WHERE membership.user_id = $1
    ORDER BY p.name, p.tenant_id, p.id LIMIT 50
  `, [userId]);
  return rows;
}

export async function createProjectTask(userId: string, tenantId: string, projectId: string, title: string) {
  const { rows } = await getPool().query<{ id: string; title: string; status: 'open' }>(`
    INSERT INTO project_task (tenant_id, project_id, title)
    SELECT p.tenant_id, p.id, $4
    FROM project AS p
    JOIN tenant_member AS membership ON membership.tenant_id = p.tenant_id
    WHERE membership.user_id = $1 AND p.tenant_id = $2 AND p.id = $3
    RETURNING id, title, status
  `, [userId, tenantId, projectId, title]);
  return rows[0];
}

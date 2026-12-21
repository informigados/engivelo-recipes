import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getAuth } from '../../../../lib/auth.ts';
import { findProject, validProjectIds } from '../../../../lib/projects.ts';
import { TaskForm } from './task-form.tsx';

export const metadata = { title: 'Create a task' };

export default async function ProjectPage({ params }: PageProps<'/projects/[tenantId]/[projectId]'>) {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) redirect('/');
  const { tenantId, projectId } = await params;
  if (!validProjectIds(tenantId, projectId)) notFound();
  const project = await findProject(session.user.id, tenantId, projectId);
  if (!project) notFound();
  return (
    <>
      <p className="project-context"><Link href="/">Projects</Link> / {project.name}</p>
      <h1>Create a task</h1>
      <TaskForm endpoint={`/api/tenants/${tenantId}/projects/${projectId}/tasks`} />
    </>
  );
}

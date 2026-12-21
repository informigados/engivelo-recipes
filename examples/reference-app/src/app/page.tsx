import { headers } from 'next/headers';
import Link from 'next/link';
import { getAuth } from '../lib/auth.ts';
import { listProjects } from '../lib/projects.ts';
import { SignIn } from './sign-in.tsx';

export default async function Projects() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) {
    return (
      <>
        <h1>Sign in</h1>
        <p className="project-context">Use a seeded account to open a project.</p>
        <SignIn />
      </>
    );
  }
  const projects = await listProjects(session.user.id);
  return (
    <>
      <h1>Projects</h1>
      {projects.length === 0 ? <p>You have no assigned projects.</p> : (
        <ul className="project-list">
          {projects.map((project) => (
            <li key={`${project.tenant_id}/${project.id}`}>
              <Link href={`/projects/${project.tenant_id}/${project.id}`}>{project.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

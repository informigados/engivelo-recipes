# Scope project access to the authenticated tenant

## Problem and applicability

A project ID or a tenant name from an HTTP request does not establish access.
Use this recipe for a shared PostgreSQL database with application-level tenant
membership and tenant-owned projects.

## Prerequisites and risks

The [reference app](../../../examples/reference-app/README.md) provides two
synthetic tenants with disjoint memberships. Derive the actor from the
verified session. Apply the tenant predicate to each query that reads or
mutates related resources.

## Contract and implementation

The [project route](../../../examples/reference-app/src/app/api/tenants/%5BtenantId%5D/projects/%5BprojectId%5D/route.ts)
requires a session, a valid tenant ID, and a project ID under that tenant. The
[SQL](../../../examples/reference-app/src/lib/projects.ts) joins the project
to the actor's membership and filters by both IDs in the same statement.
The response is HTTP 200 for legitimate access, HTTP 401 without a session,
and the same HTTP 404 payload for missing and inaccessible resources.

## Verification and acceptance

From the repository root with the configured disposable database:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration isolation
```

The [integration test](../../../examples/reference-app/checks/integration/isolation.test.ts)
exercises both legitimate accounts, swapped project IDs, unknown IDs, and
anonymous access. The related [task validation recipe](../../validation/server-validation/README.md)
verifies the write path using the same tenant relationship.

## Limitations

The example illustrates explicitly scoped SQL and database foreign keys.
Applications adding background jobs, exports, or PostgreSQL row-level
security must define their own authorization scope for those entry points.

## Official references

- [Next.js authentication and authorization](https://nextjs.org/docs/app/guides/authentication)
- [PostgreSQL foreign keys](https://www.postgresql.org/docs/18/ddl-constraints.html#DDL-CONSTRAINTS-FK)
- [Parameterized queries in node-postgres](https://node-postgres.com/features/queries)

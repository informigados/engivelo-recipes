# Validate and persist a task on the server

## Problem and applicability

Client validation improves form feedback, but clients can send arbitrary
content. Use this recipe for a small JSON endpoint that creates a task in an
existing project.

## Prerequisites and risks

Run the [reference app](../../../examples/reference-app/README.md) with a
disposable PostgreSQL database. Keep the byte limit and field rules separate.
Derive actor and tenant access from the verified session and database.

## Contract and implementation

[POST tasks](../../../examples/reference-app/src/app/api/tenants/%5BtenantId%5D/projects/%5BprojectId%5D/tasks/route.ts)
requires a valid session, a matching application origin, and an accessible
project. It accepts a JSON object containing only the `title` field.

[The parser](../../../examples/reference-app/src/lib/task-input.ts) reads at
most 4,096 bytes into its buffer and uses Zod to trim a 1–120 character title.
Errors distinguish malformed JSON (400), excess bytes (413), unsupported
media (415), and an invalid payload (422). Successful requests return HTTP 201
and the persisted ID, title, and initial status. The [scoped insert](../../../examples/reference-app/src/lib/projects.ts)
uses the tenant, project, and actor in the same SQL statement.

## Verification and acceptance

From the repository root with the configured disposable database:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration validation
```

The [integration test](../../../examples/reference-app/checks/integration/validation.test.ts)
verifies authentication, origin, byte limits with and without Content-Length,
invalid fields, cross-tenant denial, and persistence of the trimmed title
with the correct tenant and project.

## Limitations

This example defines a JSON contract for one endpoint. The hosting stack
should enforce its own transport limits and request timeouts.

## Official references

- [Zod validation](https://zod.dev/basics)
- [Next.js Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route)
- [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)

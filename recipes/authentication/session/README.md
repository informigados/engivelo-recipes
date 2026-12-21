# Use a database-backed session

## Problem and applicability

A service must deny anonymous access and invalidate a session at logout,
including when a client presents the same cookie again. Use this recipe for a
Node.js service with browser clients and a PostgreSQL database.

## Prerequisites and risks

Use the [reference app setup](../../../examples/reference-app/README.md) to
start an isolated database and seed synthetic users. Use HTTPS, an explicit
trusted application origin, and a deployment-provided secret. Keep cookies
and passwords out of logs.

## Contract and implementation

- Configure [Better Auth](../../../examples/reference-app/src/lib/auth.ts)
  with PostgreSQL, email/password authentication, and server-side session lookup.
  Keep public registration disabled. The setup script provisions synthetic
  accounts locally via the library.
- Mount the [Next.js route](../../../examples/reference-app/src/app/api/auth/%5B...all%5D/route.ts).
  Better Auth handles the password, session cookie, origin checks, and session
  deletion.
- Resolve the session on the server for [GET /api/me](../../../examples/reference-app/src/app/api/me/route.ts).
  Return HTTP 401 without a valid session and HTTP 200 with only the user ID on
  success. Prevent caching of either response.

## Verification and acceptance

With a disposable database configured per the reference app instructions,
run from the repository root:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration session
```

The [integration test](../../../examples/reference-app/checks/integration/session.test.ts)
checks anonymous denial, successful login with an HttpOnly cookie, successful
logout, rejection of the same cookie after logout, and removal of the session
row in PostgreSQL.

## Limitations

This example covers local seeded accounts. Account recovery, email verification,
MFA, and production account lifecycle management require additional work.

## Official references

- [Better Auth with Next.js](https://better-auth.com/docs/integrations/next)
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management)
- [Better Auth PostgreSQL adapter](https://better-auth.com/docs/adapters/postgresql)

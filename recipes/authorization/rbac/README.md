# Enforce administrator permissions on the server

## Problem and applicability

A signed-in account can be authenticated without authorization to read the user
directory. This recipe fits applications with two roles and a small internal
directory.

## Prerequisites and risks

Use the [reference app setup](../../../examples/reference-app/README.md).
Manage role grants using trusted administrative tooling. Client headers and
request data are untrusted for role assignment.

## Contract and implementation

The [directory route](../../../examples/reference-app/src/app/api/admin/users/route.ts)
resolves the authenticated actor and verifies the administrator grant in
PostgreSQL in the same statement that selects user IDs. The example grants
administrator privileges through `app_admin`. Everyone else is an ordinary
member. An anonymous user receives HTTP 401, a signed-in member receives HTTP
403, and an administrator receives HTTP 200 with up to 50 user IDs.

## Verification and acceptance

After configuring the disposable PostgreSQL instance, run from the repository root:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration rbac
```

The [RBAC test](../../../examples/reference-app/checks/integration/rbac.test.ts)
proves anonymous denial, denial to a member presenting a role header,
administrator access, and permission revocation on the next request.

## Limitations

This recipe implements a single application-wide administrator role. Tenant
membership has its own access contract. The bounded directory has no pagination.

## Official references

- [Next.js authorization guidance](https://nextjs.org/docs/app/guides/authentication)
- [PostgreSQL constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)

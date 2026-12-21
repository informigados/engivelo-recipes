---
name: rbac
description: Enforce an administrator-only action in server-side SQL and verify access for ordinary members and administrators.
license: MIT
---

# Enforce an administrator-only action in server-side SQL and verify access for ordinary members and administrators

## Applicability

Use for an application-wide administrator grant. For tenant roles, also verify tenant membership and resource scope.

## Apply and verify

1. Read the [recipe](../../recipes/authorization/rbac/README.md) and its test prerequisites.
2. Derive the actor from the session and combine the grant check with the protected query. Check access again after revoking the role.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration rbac
   ```

Verify HTTP 403 for a member, HTTP 200 for an administrator, and HTTP 403 after revocation.

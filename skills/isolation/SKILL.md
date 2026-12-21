---
name: isolation
description: Scope PostgreSQL access by the authenticated actor, tenant ID, and related resource ID.
license: MIT
---

# Scope PostgreSQL access by the authenticated actor, tenant ID, and related resource ID

## Applicability

Use when tenants share tables. Job and export authorization need separate coverage when added.

## Apply and verify

1. Read the [recipe](../../recipes/multi-tenancy/isolation/README.md) and its test prerequisites.
2. Join the actor's membership and constrain both resource and tenant in the query. Present mismatched, inaccessible, and unknown IDs with the same HTTP 404 contract.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration isolation
   ```

Verify both legitimate tenants and the crossed-ID cases.

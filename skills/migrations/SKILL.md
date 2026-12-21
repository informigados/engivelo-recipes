---
name: migrations
description: Apply and test forward PostgreSQL migrations with an immutable version history and rollback on failure.
license: MIT
---

# Apply and test forward PostgreSQL migrations with an immutable version history and rollback on failure

## Applicability

Use for transactional DDL against disposable PostgreSQL. Plan operations that require running outside transactions separately.

## Apply and verify

1. Read the [recipe](../../recipes/database/migrations/README.md) and its test prerequisites.
2. Add a new SQL version, review the prior state and default values, then verify fresh install, upgrade, and rollback.
3. With the disposable test database configured, run:

   ```sh
   pnpm --filter @engivelo/reference-app test:integration migrations
   ```

Verify recorded versions, preservation of an existing row, and atomic rollback.

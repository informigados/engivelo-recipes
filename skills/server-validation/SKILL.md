---
name: server-validation
description: Validate bounded JSON on the server and verify that only valid input is persisted in PostgreSQL.
license: MIT
---

# Validate bounded JSON on the server and verify that only valid input is persisted in PostgreSQL

## Applicability

Use for a small JSON endpoint. Streaming uploads need a separate media and size contract.

## Apply and verify

1. Read the [recipe](../../recipes/validation/server-validation/README.md) and its test prerequisites.
2. Bound the body before parsing, validate a strict schema, then insert under the authorized tenant and project. Provide field-level errors that omit raw user input.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration validation
   ```

Verify invalid requests leave the table empty and a valid request writes the normalized title.

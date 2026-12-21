---
name: idempotent-webhook
description: Verify idempotent handling of a local synthetic event and reject conflicting event IDs.
license: MIT
---

# Verify idempotent handling of a local synthetic event and reject conflicting event IDs

## Applicability

Use only for simulated billing and synthetic tenant credit events. Provider integration requires signing, verification, and delivery contracts specific to the provider.

## Apply and verify

1. Read the [recipe](../../recipes/billing/idempotent-webhook/README.md) and its test prerequisites.
2. Use a unique event ID and update the balance only when that event is inserted. Run concurrent retries against the disposable database.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration webhook
   ```

Verify one effect per ID, HTTP 422 for invalid input, and HTTP 409 for conflicting reuse.

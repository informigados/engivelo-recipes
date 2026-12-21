---
name: form-states
description: Implement and test a task form with keyboard access, field errors, a pending state, and confirmation from a real write.
license: MIT
---

# Implement and test a task form with keyboard access, field errors, a pending state, and confirmation from a real write

## Applicability

Use for the authenticated reference form with prepared Chromium and a disposable database. Treat screen-reader and browser-wide coverage as separate checks.

## Apply and verify

1. Read the [recipe](../../recipes/ui/form-states/README.md) and its test prerequisites.
2. Retain focus or return it to the invalid field, announce progress and results, and submit through the real API. Verify that repeat activation while saving produces one row.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:e2e form-states.spec.ts
   ```

Verify an accessible error, focus, pending state, confirmation, and persisted data.

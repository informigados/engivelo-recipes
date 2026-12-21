---
name: safe-logging
description: Define an allowlisted structured HTTP outcome log and verify that sensitive request values stay out of output.
license: MIT
---

# Define an allowlisted structured HTTP outcome log and verify that sensitive request values stay out of output

## Applicability

Use when a fixed event name and status provide enough diagnostic context. Review proxy, platform, and database logs separately.

## Apply and verify

1. Read the [recipe](../../recipes/observability/safe-logging/README.md) and its test prerequisites.
2. Construct the record from server-controlled fields and verify output through the actual app process using synthetic credential markers.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration logging
   ```

Verify the exact JSON fields and the absence of request data in captured output.

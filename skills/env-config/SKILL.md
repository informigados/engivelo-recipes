---
name: env-config
description: Verify server-only Next.js boot configuration, sanitized configuration errors, and the process health route.
license: MIT
---

# Verify server-only Next.js boot configuration, sanitized configuration errors, and the process health route

## Applicability

Use for an App Router application with the Node.js runtime. For Edge or serverless runtimes, confirm when the platform runs startup hooks.

## Apply and verify

1. Read the [recipe](../../recipes/architecture/env-config/README.md) and its test prerequisites.
2. Require an explicit canonical origin, parse server values in one place, and report variable names on failure. Verify the real production server exits on invalid configuration.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:boot
   ```

Expect invalid startup to exit with code 1 and the healthy server to return HTTP 200.

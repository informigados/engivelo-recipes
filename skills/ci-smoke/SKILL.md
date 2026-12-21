---
name: ci-smoke
description: Run the Playwright smoke check against a production Next.js build and make failure block the CI job.
license: MIT
---

# Run the Playwright smoke check against a production Next.js build and make failure block the CI job

## Applicability

Use for a short production-build journey with prepared Chromium and disposable PostgreSQL. Test broader workflows separately.

## Apply and verify

1. Read the [recipe](../../recipes/testing/ci-smoke/README.md) and its test prerequisites.
2. Check the process health contract, sign in, and navigate to a real authorized project. Run the same command locally and in CI without retries or failure suppression.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:smoke
   ```

Verify the healthy baseline passes and that a deliberately broken health contract in a disposable checkout fails.

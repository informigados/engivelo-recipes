# Gate CI with a production browser smoke test

## Problem and applicability

A successful build does not exercise deployed entry points. Use a short
browser journey to check production boot, session creation, and authorized
navigation against disposable data.

## Prerequisites and risks

Use the [reference app verification setup](../../../examples/reference-app/README.md#verification).
Keep smoke tests short and use synthetic data with clean teardown. Fail the job
if setup or a critical assertion fails.

## Contract and implementation

The [browser fixture](../../../examples/reference-app/checks/browser/fixture.ts)
launches the production Next.js build and seeds a separate PostgreSQL
database. The [smoke test](../../../examples/reference-app/checks/browser/smoke.spec.ts)
checks the exact health response, signs in, and navigates to a tenant project.
The [workflow](../../../.github/workflows/catalog.yml) runs the same smoke
alongside the form test inside the blocking browser suite. It stops PostgreSQL
in a cleanup step.

## Verification and acceptance

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:smoke
```

A clean build passes. In a disposable checkout, deliberately breaking the
health response body makes the browser suite return a nonzero exit status.

## Limitations

This gate covers Chromium and selected user-facing behavior. Hosted CI
execution and any branch protection policy depend on the GitHub repository.

## Official references

- [Playwright CI setup](https://playwright.dev/docs/ci)
- [Next.js with Playwright](https://nextjs.org/docs/app/guides/testing/playwright)
- [GitHub Actions conditions](https://docs.github.com/en/actions/using-jobs/using-conditions-to-control-job-execution)

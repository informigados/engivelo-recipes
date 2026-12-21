# Build an accessible task form with real submission

## Problem and applicability

A form needs to keep users oriented during validation, network latency, and
retries. This recipe uses a React form backed by the authenticated task API
and PostgreSQL.

## Prerequisites and risks

Follow the [reference app verification setup](../../../examples/reference-app/README.md#verification)
for PostgreSQL and Chromium. Provide labels, visible focus, text error
feedback, and live status. Keep server rules authoritative and avoid displaying
raw exceptions.

## Contract and implementation

The [task form](../../../examples/reference-app/src/app/projects/%5BtenantId%5D/%5BprojectId%5D/task-form.tsx)
posts a title to the [validated task route](../../validation/server-validation/README.md).
A field error is associated with the input and returns focus there.
The live status announces a pending submission. The submit
guard prevents repeat activation during the request. Confirmation follows
the actual HTTP 201 response, and failures keep the draft available.

## Verification and acceptance

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:e2e form-states.spec.ts
```

The [browser test](../../../examples/reference-app/checks/browser/form-states.spec.ts)
uses a 375px viewport and keyboard submission. It verifies focus, contrast
of action and error text, an accessible error description, pending feedback,
and exactly one persisted task after retrying the key while the request is
pending. It also verifies that an expired session leaves the draft in place.

## Limitations

This test covers the specified Chromium interaction and representative
contrast pairs. Assistive technology and additional browsers require their
own verification.

## Official references

- [W3C WAI form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Playwright actionability](https://playwright.dev/docs/actionability)

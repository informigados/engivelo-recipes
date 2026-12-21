# Emit structured logs without sensitive data

## Problem and applicability

Dumping a request or exception into a log can persist credentials and input
data. Use a small event vocabulary and an allowlist when request outcomes can
be diagnosed from operational fields alone.

## Prerequisites and risks

Use the [reference app](../../../examples/reference-app/README.md).
Review framework, proxy, driver, and log collector settings separately because
they can emit their own events.

## Contract and implementation

The [task handler](../../../examples/reference-app/src/app/api/tenants/%5BtenantId%5D/projects/%5BprojectId%5D/tasks/route.ts)
passes only the HTTP status to the [logger](../../../examples/reference-app/src/lib/safe-log.ts).
The logger constructs one JSON line with UTC time, severity, a fixed event
name, and numeric status. It excludes raw errors, headers, session IDs,
passwords, tokens, bodies, and URLs by construction.

## Verification and acceptance

With the test database URL configured:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration logging
```

The [test](../../../examples/reference-app/checks/integration/logging.test.ts)
submits synthetic sensitive data to the real HTTP route and verifies the exact
event fields and absence of sensitive values in the app process output.

## Limitations

This pattern applies to the task submission event. Other log sources require
review, access controls, and retention appropriate to the deployment.

## Official references

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [Node.js Console](https://nodejs.org/api/console.html)

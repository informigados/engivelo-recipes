# Validate server configuration at startup

## Problem

A mistyped origin can turn into a runtime incident if every request reads and
interprets its own configuration. Websites also risk leaking values when they
print the raw environment in an exception.

## Applicability and prerequisites

Use this pattern in a Next.js App Router application running on Node.js. See the
[reference app setup](../../../examples/reference-app/README.md) for the exact
toolchain and commands.

## Contract and risks

`APP_ORIGIN` is the application's canonical browser origin. Set it to an HTTPS
origin or an HTTP loopback origin during local development. Supply only the
origin with no path, query, credentials, trailing slash, or fragment. Startup
fails with the variable name and format guidance when the value is missing or
invalid. Keep server configuration out of `NEXT_PUBLIC_*` variables.

The same startup parser validates the syntax of `DATABASE_URL` and the
presence and minimum length of `BETTER_AUTH_SECRET`. Generate the secret
locally and supply it only to server processes.

## Implementation

1. Implement a pure parser that returns typed configuration. Use the URL
   parser and compare the result with the supplied canonical origin.
   See [config.ts](../../../examples/reference-app/src/lib/config.ts).
2. Call the parser from Next.js' Node.js startup hook so the server verifies
   its inputs before serving requests. See
   [instrumentation.ts](../../../examples/reference-app/src/instrumentation.ts).
3. Expose a minimal [health route](../../../examples/reference-app/src/app/api/health/route.ts)
   that reports process health.

## Verification and acceptance

From the repository root:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:boot
```

The [tests](../../../examples/reference-app/checks/boot.test.ts) start the real
Next.js production server. They verify failed startup on missing or invalid
configuration, absence of a synthetic marker in error output, and HTTP 200
with `{"status":"ok"}` when configuration is valid.

## Limitations

The health endpoint checks the application process. Downstream dependencies
need separate readiness checks if the deployment depends on their availability.

## Official references

- [Next.js instrumentation](https://nextjs.org/docs/app/guides/instrumentation)
- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Node.js WHATWG URL API](https://nodejs.org/api/url.html#the-whatwg-url-api)

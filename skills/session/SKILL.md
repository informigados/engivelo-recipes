---
name: session
description: Integrate a database-backed Better Auth session, protect a server route, and verify logout revokes the saved session.
license: MIT
---

# Integrate a database-backed Better Auth session, protect a server route, and verify logout revokes the saved session

## Applicability

Use for a browser app backed by PostgreSQL. Architecture changes such as stateless tokens or externally managed identity need their own session contract.

## Apply and verify

1. Read the [recipe](../../recipes/authentication/session/README.md) and its test prerequisites.
2. Resolve the actor from the library on the server. Keep the cookie cache disabled for immediate revocation and verify the saved cookie after logout.
3. From the repository root, build the app if needed and run the relevant check:

   ```sh
   pnpm --filter @engivelo/reference-app build
   pnpm --filter @engivelo/reference-app test:integration session
   ```

Verify anonymous access and the revoked cookie return HTTP 401.

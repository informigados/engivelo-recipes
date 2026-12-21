# Reference app

A local Next.js App Router example for the Engivelo foundations. The application
exposes JSON endpoints for verifying the recipe contracts.

## Local setup

Install dependencies using the [repository quickstart](../../README.md#quickstart).
In this directory, copy [.env.example](.env.example) to `.env.local`. Generate
independent values for `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, and
`DEMO_PASSWORD`. Run the following command once per value:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Set `DATABASE_URL` to `postgresql://recipes:<POSTGRES_PASSWORD>@127.0.0.1:54329/recipes`,
substituting the generated database password.

```sh
docker compose --env-file .env.local up -d --wait --wait-timeout 60
pnpm db:setup
pnpm dev
```

The [Compose service](compose.yaml) runs PostgreSQL 18.7 with temporary storage
and a loopback port. Alternatively, use an existing disposable PostgreSQL
instance on loopback and set its port in the connection URL. `pnpm db:migrate`
applies schema changes on its own. `pnpm db:setup` also provisions synthetic
accounts using `DEMO_PASSWORD`.

| Endpoint | Contract |
| --- | --- |
| `GET /api/health` | Returns process health. |
| `POST /api/auth/sign-in/email` | Accepts `email` and `password` and issues a session cookie. |
| `POST /api/auth/sign-out` | Revokes the current session. |
| `GET /api/me` | Returns the signed-in user's ID. |
| `GET /api/admin/users` | Lists IDs for application administrators. |
| `GET /api/tenants/{tenantId}/projects/{projectId}` | Returns details to an authorized tenant member. |
| `POST /api/tenants/{tenantId}/projects/{projectId}/tasks` | Persists a validated `title` for an authorized member. Requires a matching `Origin`. |

The account `member@example.test` belongs to Alpha and `other-member@example.test`
belongs to Beta. `admin@example.test` can query the admin directory. Find the
seeded IDs in [setup.ts](src/lib/setup.ts). Stop the development server and run
`docker compose --env-file .env.local down` to discard the local database.

Open `http://127.0.0.1:3000/` to sign in, choose a project, and create a task.
Set `ENABLE_SYNTHETIC_WEBHOOK=1` to enable the
[local synthetic webhook](../../recipes/billing/idempotent-webhook/README.md).

## Verification

From the repository root, build and test the production startup path:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:boot
```

With the disposable PostgreSQL instance running, export the test database URL
in the shell. For example, using a POSIX shell with the generated password in
`POSTGRES_PASSWORD`:

```sh
export TEST_DATABASE_URL="postgresql://recipes:${POSTGRES_PASSWORD}@127.0.0.1:54329/postgres"
pnpm --filter @engivelo/reference-app test:integration
```

Use `$env:TEST_DATABASE_URL` to set the same value in PowerShell. The test user
must be able to create databases. Each integration test creates and drops its
own database. The boot tests require no database connection.

For the browser checks, use the pinned Playwright CLI to install Chromium's
headless shell. Set the Playwright option below to retain any other cached
browser versions. On PowerShell, set `$env:PLAYWRIGHT_SKIP_BROWSER_GC = '1'`
before running the install command without the POSIX environment prefix.

```sh
PLAYWRIGHT_SKIP_BROWSER_GC=1 pnpm --filter @engivelo/reference-app exec playwright install --only-shell chromium
pnpm --filter @engivelo/reference-app test:e2e
```

The browser runs use the production build and the same disposable PostgreSQL
configuration as the integration suite. `pnpm --filter @engivelo/reference-app
test:smoke` selects the smoke alone.

Next.js 16.5.3, TypeScript 6.0.3, Better Auth 1.7.31, Zod 4.6.7, and PostgreSQL
18.7 were used with Playwright 1.66.1 for local verification.

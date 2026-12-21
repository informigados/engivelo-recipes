# Make a synthetic webhook idempotent

## Problem and applicability

An event sender may retry after a timeout or deliver identical events
concurrently. A database-backed effect should be applied once per event ID.
This local example grants fictional credits to a seeded tenant.

## Prerequisites and risks

Set up the [disposable reference app](../../../examples/reference-app/README.md)
and enable `ENABLE_SYNTHETIC_WEBHOOK=1` in the local app environment. The route
is disabled by default and requires loopback application and database hosts.
Use synthetic event IDs and amounts. Provider authentication, signature
verification, and real billing are outside this example.

## Contract and implementation

Send JSON to `POST /api/synthetic/webhook` with `id` and `tenantId` as UUIDs,
`type: "credits.granted"`, and integer `credits` from 1 to 100.
The [handler](../../../examples/reference-app/src/app/api/synthetic/webhook/route.ts)
rejects invalid events with HTTP 422. In
[one SQL statement](../../../examples/reference-app/src/lib/synthetic-billing.ts),
PostgreSQL inserts the event under a unique ID and updates the balance only
for a newly accepted event. A matching retry returns `duplicate`, and reuse
of an existing ID with different data returns HTTP 409.

## Verification and acceptance

With the test database URL configured, run from the repository root:

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration webhook
```

The [test](../../../examples/reference-app/checks/integration/webhook.test.ts)
sends concurrent deliveries and checks the stored event rows and credit
balance. It also checks disabled mode, invalid input, and conflicting retries.

## Limitations

The unique constraint covers one local database and one synthetic event type.
External effects and provider delivery semantics need their own integration design.

## Official references

- [PostgreSQL INSERT and ON CONFLICT](https://www.postgresql.org/docs/18/sql-insert.html)
- [PostgreSQL transaction isolation](https://www.postgresql.org/docs/18/transaction-iso.html)

# Apply and verify PostgreSQL schema migrations

## Problem and applicability

An application must be able to create a clean schema and upgrade a database
that already holds records. Use this recipe for a small PostgreSQL schema
that can be migrated with transactional DDL.

## Prerequisites and risks

Follow the [reference app setup](../../../examples/reference-app/README.md)
for the disposable PostgreSQL database. Review SQL before applying it. Changes
that rewrite or lock large tables need a deployment plan appropriate to the
application and database load.

## Contract and implementation

The [migration runner](../../../examples/reference-app/src/lib/migrations.ts)
uses one connection and one transaction for DDL and version records. A
transaction-scoped advisory lock serializes migration runs. The ledger records
the version and digest of each SQL file so edits to applied migrations fail
explicitly.

The [migration directory](../../../examples/reference-app/migrations) contains
the Better Auth schema, the tenant and task schema, and a small upgrade adding
task status. The upgrade defaults existing tasks to `open` and rejects
unsupported values. Add a new file for schema changes after application.

## Verification and acceptance

From the repository root with the configured disposable database:

```sh
pnpm --filter @engivelo/reference-app db:migrate
pnpm --filter @engivelo/reference-app test:integration migrations
```

The [integration tests](../../../examples/reference-app/checks/integration/migrations.test.ts)
cover concurrent setup on a blank database, upgrading an existing record,
rejecting changed migration history, and rolling back preceding DDL when a
migration fails.

## Limitations

This runner supports forward migrations with SQL that PostgreSQL can run
inside a transaction. Operations such as `CREATE INDEX CONCURRENTLY` need
a separate operational procedure.

## Official references

- [PostgreSQL transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html)
- [PostgreSQL advisory locks](https://www.postgresql.org/docs/18/explicit-locking.html#ADVISORY-LOCKS)
- [node-postgres transactions](https://node-postgres.com/features/transactions)
- [Better Auth database migrations](https://better-auth.com/docs/concepts/database)

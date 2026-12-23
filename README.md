# Engivelo Recipes

**Tested engineering recipes for building better SaaS.** Part of Engivelo by
[INformigados](https://github.com/informigados).

[![Latest release](https://img.shields.io/github/v/release/informigados/engivelo-recipes?logo=github)](https://github.com/informigados/engivelo-recipes/releases/latest)
[![CI](https://github.com/informigados/engivelo-recipes/actions/workflows/catalog.yml/badge.svg?branch=main)](https://github.com/informigados/engivelo-recipes/actions/workflows/catalog.yml)
[![Node.js 26 LTS](https://img.shields.io/badge/Node.js-26%20LTS-339933?logo=node.js&logoColor=white)](.node-version)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-16A34A)](LICENSE)

[🚀 Quickstart](#quickstart) · [📚 Recipes](#recipe-index) ·
[🛠️ Reference app](examples/reference-app/README.md) · [🤝 Contribute](CONTRIBUTING.md)

## 📦 What's included

- **Ten tested recipes** for SaaS foundations, from boot configuration and sessions to tenant isolation and browser smoke tests.
- **Ten Agent Skills** with implementation guidance and verification commands. See the [compatibility notes](docs/en/skills.md).
- **One reference app** using Next.js and PostgreSQL. It runs locally with disposable databases and synthetic data.

## Quickstart

Install the Node.js version pinned in [.node-version](.node-version) and
pnpm 12.30.1. Clone the repository or extract the source ZIP from the
[latest release](https://github.com/informigados/engivelo-recipes/releases/latest).
[Node.js downloads](https://nodejs.org/en/download) · [pnpm installation](https://pnpm.io/installation)

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm catalog:search --category ui --tag playwright
```

The catalog checks run locally without a database or AI key. To verify the
examples, follow the [reference app verification guide](examples/reference-app/README.md#verification)
for PostgreSQL and Chromium.

## Recipe index

<!-- catalog:start -->

| Recipe | Category | Tags | Kind | Maturity |
| --- | --- | --- | --- | --- |
| [Validate server configuration at startup](recipes/architecture/env-config/README.md) | architecture | configuration, nextjs, startup | example | tested |
| [Use a database-backed session](recipes/authentication/session/README.md) | authentication | authentication, nextjs, postgresql, session | example | tested |
| [Enforce administrator permissions on the server](recipes/authorization/rbac/README.md) | authorization | authorization, postgresql, rbac | example | tested |
| [Make a synthetic webhook idempotent](recipes/billing/idempotent-webhook/README.md) | billing | postgresql, idempotency, webhook | example | tested |
| [Apply and verify PostgreSQL schema migrations](recipes/database/migrations/README.md) | database | database, migrations, postgresql | example | tested |
| [Scope project access to the authenticated tenant](recipes/multi-tenancy/isolation/README.md) | multi-tenancy | authorization, isolation, postgresql, tenancy | example | tested |
| [Emit structured logs without sensitive data](recipes/observability/safe-logging/README.md) | observability | logging, redaction, privacy | example | tested |
| [Gate CI with a production browser smoke test](recipes/testing/ci-smoke/README.md) | testing | ci, e2e, playwright | example | tested |
| [Build an accessible task form with real submission](recipes/ui/form-states/README.md) | ui | accessibility, forms, playwright | example | tested |
| [Validate and persist a task on the server](recipes/validation/server-validation/README.md) | validation | postgresql, server-validation, zod | example | tested |

<!-- catalog:end -->

The [JSON catalog](catalog.json) includes categories, tags, skill paths, and
tested versions. Search by exact category or tag. Repeat `--tag` to require
every specified tag. **Tested** means the executable example has a documented
test command, verification date, and tested versions.

## Catalog tools

| Command | Purpose |
| --- | --- |
| `pnpm validate:catalog` | Validate metadata, unique slugs, recipe paths, and skill frontmatter. |
| `pnpm build` | Generate the README index and the static JSON catalog. |
| `pnpm check:index` | Check freshness of both generated outputs without writing files. |
| `pnpm check:links` | Check local Markdown links, images, and heading fragments. |
| `pnpm catalog:search` | Search the generated catalog by category and tags. |
| `pnpm check` | Run validation, freshness and link checks, lint, type checking, and tests. |

## ✅ Verification and scope

GitHub Actions runs catalog and boot checks on Linux, macOS, and Windows.
PostgreSQL integration and Chromium browser tests run in the Linux job.
Billing uses synthetic events. Browser coverage includes selected keyboard,
focus, contrast, and smoke scenarios. See the [engineering notes](docs/en/engineering.md).

## 🤝 Community

[Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md) ·
[Code of conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE) 

## 👥 Authors

- [Alex Brito](https://github.com/alexbritodev)
- [INformigados](https://github.com/informigados)

## 📄 License

This project is licensed under the [MIT License](LICENSE).

# Catalog engineering notes

- The Markdown source and recipe metadata are the editorial source of truth. The
  build writes UTF-8 with LF and generates the index in repository path order
  without timestamps. CI checks for drift before regeneration.
- The catalog uses JSON Schema 2020-12 with Ajv strict mode. The validator also
  checks cross-file requirements such as slug uniqueness and exact-case paths.
  [JSON Schema](https://json-schema.org/draft/2020-12) · [Ajv](https://ajv.js.org/json-schema.html)
- Skills use YAML frontmatter. The check validates the required name and
  description and expects a Markdown body. The link checker parses Markdown
  and verifies local paths and GitHub-style heading fragments. Agent
  compatibility requires a separate hands-on check.
  [Agent Skills](https://agentskills.io/specification) · [Markdown-it](https://github.com/markdown-it/markdown-it) · [YAML](https://eemeli.org/yaml/) · [GitHub Slugger](https://github.com/Flet/github-slugger)
- Catalog tools run using Node.js LTS native TypeScript support. Type checking
  runs separately in strict mode. The lockfile pins dependencies, and CI uses
  read-only repository permissions and actions pinned to releases' commit SHAs.
  [Node.js](https://nodejs.org/download/release/v26.12.1/docs/api/typescript.html) · [pnpm CI](https://pnpm.io/continuous-integration) · [Vitest](https://vitest.dev/guide/) · [GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- TypeScript 6 follows the compatibility range supported by typescript-eslint.
  The development dependencies use MIT, ISC, or Apache-2.0 for the direct
  packages. The pnpm workspace records exact age exceptions for the reviewed
  Markdown parser and typescript-eslint packages selected for this lockfile.
  [typescript-eslint compatibility](https://typescript-eslint.io/users/dependency-versions/)

## Reference app

- Next.js starts from a typed server configuration and exposes only process
  health on its health route. Application routes obtain connection pools lazily
  so production builds can run without a database. Better Auth manages
  credential verification and PostgreSQL-backed sessions.
  [Next.js instrumentation](https://nextjs.org/docs/app/guides/instrumentation) · [Better Auth](https://better-auth.com/docs/concepts/session-management)
- Application-wide administrator grants and per-tenant membership are distinct
  records. Scoped SQL enforces the relevant permission in the same statement
  that reads or writes the protected resource. Foreign keys bind tasks to
  projects by both tenant and project ID.
  [PostgreSQL foreign keys](https://www.postgresql.org/docs/18/ddl-constraints.html)
- Integration tests start the production Next.js build and use disposable
  PostgreSQL databases. Schema tests call the migration runner directly.
  Compose provides only the local database. The integration job uses Linux for
  Compose, and the boot checks run on the three runner operating systems.

# Agent Skills

Each [catalog entry](../../catalog.json) includes the path to a matching
skill in [skills](../../skills). Use a skill from the repository alongside its
linked recipe. Its test commands run locally with the documented test
environment and require no AI key.

## Verified in Codex

On Windows, Codex CLI 0.179.0 discovered all ten skills through the local
`codex app-server --stdio` and its `skills/list` request. The check placed
copies under `.agents/skills/` in a temporary repository. From this checkout,
the active Codex session followed the [safe logging skill](../../skills/safe-logging/SKILL.md)
and ran its commands against the local reference app.

```sh
pnpm --filter @engivelo/reference-app build
pnpm --filter @engivelo/reference-app test:integration logging
```

Discovery verifies the skill names and descriptions in this local agent
version. To apply the skill with its relative links, keep its repository
layout available. Other agents and automatic invocation have separate
compatibility requirements.

[Agent Skills specification](https://agentskills.io/specification) ·
[Codex App Server](https://developers.openai.com/codex/app-server)

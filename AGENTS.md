# AGENTS.md

## Stack
- TypeScript strict, Zod, MCP server v2 SDK, ToolLoopAgent, Playwright, Vitest.

## Commands
- Install: `npm ci`
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Test: `npm test`

## Boundaries
- Never write files outside `src/` and `tests/` without explicit human approval.
- `propose_a11y_patch` only returns a diff; applying it requires `user-approval`.
- Never print to stdout from the MCP server; use stderr.

## Forbidden patterns
- Plaintext secrets, committed `.env`, Heroku URLs, `gridfs-stream`, legacy `server.tool()`, `maxSteps`.

## PR rules
- Small atomic commits; typecheck, lint and tests must pass.
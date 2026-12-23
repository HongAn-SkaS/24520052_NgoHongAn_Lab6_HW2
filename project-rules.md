# Project Rules

## Stack
- Node 20+, TypeScript strict mode (no `any`), Zod for every input and output schema.
- MCP server built with the v2 SDK using `server.registerTool()` only (never legacy `server.tool()`).
- Agent: `ToolLoopAgent` with `stopWhen: isStepCount(15)` (never `maxSteps`).

## Safety
- Read-only tools set `readOnlyHint: true`. The mutating tool is blocked unless approved.
- Expected failures return `{ isError: true, content: [...] }`; they never crash the process.
- stdio transport: stdout carries JSON-RPC only; all logs go to `console.error`.
- Streamable HTTP: validate `Origin` (403 on mismatch), bind to `127.0.0.1`.

## Forbidden
- Committed secrets or `.env` files, `*.herokuapp.com` URLs, `gridfs-stream`.
- `ReactDOM.render`, Firebase v8, unguarded mutating tools.

## Git
- Atomic commits using Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `ci:`).
- Run `npm run typecheck`, `npm run lint` and `npm test` before every commit once they exist.

## AI usage
- Every AI failure is logged in AI_AUDIT.md (prompt, faulty output, root cause, verified fix).
- AI output is never merged without a test or manual verification.
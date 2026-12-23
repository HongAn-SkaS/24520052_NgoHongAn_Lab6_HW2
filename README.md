# Web-Dev MCP Server and QA Agent

MCP server (stdio) with three tools: `scan_env_secrets`, `audit_wcag_route`, `propose_a11y_patch`,
plus a bounded `ToolLoopAgent` (15 steps) with human approval on the mutating tool.

## Run
    npm ci
    npx playwright install chromium
    npm run build
    npm run inspect          # test tools in MCP Inspector
    npm run agent            # needs ANTHROPIC_API_KEY in your shell, never commit it

## Safety
- All file access is confined to PROJECT_ROOT.
- Audits only target localhost unless ALLOW_REMOTE_AUDIT=1.
- Logs go to stderr; stdout is reserved for JSON-RPC.
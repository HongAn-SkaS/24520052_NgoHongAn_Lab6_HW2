# TASK DECOMPOSITION: HW2 Custom Web-Dev MCP Server & QA Agent

## Goal
A typed MCP server (3 tools) plus a bounded ToolLoopAgent that audits a web app for
secret leaks and WCAG 2.2 AA violations, and proposes patches only after human approval.

## WBS

| ID | Work package | Deliverable | Acceptance check | Commit type |
|----|--------------|-------------|------------------|-------------|
| 1 | Repo and governance | .gitignore, .env.example, project-rules.md, AGENTS.md, AI_AUDIT.md | No secrets tracked; docs present | chore / docs |
| 2 | Server skeleton | TS strict project, McpServer, stdio transport, stderr-only logging | Server starts; stdout contains only JSON-RPC | feat |
| 3 | Tool 1: scan_env_secrets | Read-only scanner with outputSchema and structuredContent | Detects a planted fake key; returns isError on bad input | feat + test |
| 4 | Tool 2: audit_wcag_route | Playwright accessibility-tree audit of a URL | Reports a planted unlabeled button | feat + test |
| 5 | Tool 3: propose_a11y_patch | Mutating tool returning a unified diff | Never writes without approval | feat + test |
| 6 | Transport security | stderr discipline, or HTTP Origin check (403) bound to 127.0.0.1 | Bad Origin returns 403 | feat + test |
| 7 | Bounded QA agent | ToolLoopAgent, stopWhen: isStepCount(15), toolApproval gate | Loop stops at 15 steps; patch tool is gated | feat |
| 8 | Verification and CI | Vitest tests, typecheck/lint scripts, ci.yml | All gates pass locally and in CI | test / ci |
| 9 | Audit and release | AI_AUDIT.md filled, README, final secret scan | 4-part post-mortem per AI failure | docs |

## Risks
- Leaked secret in git history -> .gitignore first, scan before every push.
- Mutating tool runs unapproved -> approval gate plus a test proving it.
- stdout pollution breaks JSON-RPC -> console.error only.
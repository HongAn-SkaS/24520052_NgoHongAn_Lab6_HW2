import { anthropic } from '@ai-sdk/anthropic';
import { createMCPClient } from '@ai-sdk/mcp';
import { Experimental_StdioMCPTransport } from '@ai-sdk/mcp/mcp-stdio';
import { ToolLoopAgent, isStepCount } from 'ai';
import path from 'node:path';
import { MAX_STEPS, TOOL_APPROVAL } from './policy.js';

const INSTRUCTIONS = `You are a web QA agent.
1. Run scan_env_secrets on the project and report any finding.
2. Run audit_wcag_route on the target URL.
3. For each violation you can fix in the provided source file, call propose_a11y_patch with minimal edits.
If a tool call is not approved, do not retry it. Finish with a short report.`;

export async function createQaAgent() {
  const mcp = await createMCPClient({
    transport: new Experimental_StdioMCPTransport({
      command: 'node',
      args: [path.resolve('dist/index.js')],
      env: { PROJECT_ROOT: process.cwd() },
    }),
  });

  const tools = await mcp.tools();

  const agent = new ToolLoopAgent({
    model: anthropic('claude-sonnet-5-5'),
    instructions: INSTRUCTIONS,
    tools,
    stopWhen: isStepCount(MAX_STEPS),
    toolApproval: TOOL_APPROVAL,
  });

  return { agent, close: () => mcp.close() };
}
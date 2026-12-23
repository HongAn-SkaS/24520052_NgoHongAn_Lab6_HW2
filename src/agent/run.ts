import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import type { ModelMessage, ToolApprovalResponse } from 'ai';
import { createQaAgent } from './qaAgent.js';

const target = process.argv[2] ?? 'http://127.0.0.1:3000/bad-page.html';
const sourceFile = process.argv[3] ?? 'fixtures/bad-page.html';
const MAX_APPROVAL_ROUNDS = 5;

const { agent, close } = await createQaAgent();
const rl = readline.createInterface({ input: stdin, output: stdout });

const messages: ModelMessage[] = [
  {
    role: 'user',
    content: `Audit ${target}. The source file for this page is ${sourceFile}. Scan the project for secrets too.`,
  },
];

try {
  for (let round = 1; round <= MAX_APPROVAL_ROUNDS; round += 1) {
    const result = await agent.generate({ messages });
    messages.push(...result.responseMessages);

    for (const part of result.content) {
      if (part.type === 'tool-call' && part.toolName === 'propose_a11y_patch') {
        console.log('\n--- Patch requested ---');
        console.log(JSON.stringify(part.input, null, 2));
      }
    }

    const responses: ToolApprovalResponse[] = [];
    for (const part of result.content) {
      if (part.type !== 'tool-approval-request' || part.isAutomatic) continue;
      const answer = await rl.question('Approve this patch request? (y/N) ');
      responses.push({
        type: 'tool-approval-response',
        approvalId: part.approvalId,
        approved: answer.trim().toLowerCase() === 'y',
        reason: 'Decision made by the human reviewer',
      });
    }

    if (responses.length === 0) {
      console.log('\n=== Final report ===\n' + result.text);
      break;
    }
    messages.push({ role: 'tool', content: responses });
  }
} catch (err) {
  console.error('\nAgent failed:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
} finally {
  rl.close();
  await close();
}
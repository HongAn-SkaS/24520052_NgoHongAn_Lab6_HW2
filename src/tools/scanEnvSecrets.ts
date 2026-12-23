import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { resolveInsideRoot } from '../lib/paths.js';
import { errorResult, okResult } from '../lib/result.js';
import { scanDirectory } from '../lib/secretScanner.js';

const outputSchema = z.object({
  scannedFiles: z.number(),
  findings: z.array(
    z.object({ file: z.string(), line: z.number(), rule: z.string(), preview: z.string() }),
  ),
  envFilesNotIgnored: z.array(z.string()),
  clean: z.boolean(),
});

export function registerScanEnvSecrets(server: McpServer): void {
  server.registerTool(
    'scan_env_secrets',
    {
      title: 'Scan for leaked secrets',
      description:
        'Scan a directory inside the project for hardcoded secrets, .env files not covered by .gitignore, and forbidden URLs. Secret values are redacted in the output.',
      inputSchema: z.object({
        dir: z.string().default('.').describe('Directory to scan, relative to the project root'),
      }),
      outputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ dir }) => {
      try {
        const report = await scanDirectory(resolveInsideRoot(dir));
        return okResult({
          ...report,
          clean: report.findings.length === 0 && report.envFilesNotIgnored.length === 0,
        });
      } catch (err) {
        return errorResult(`scan_env_secrets failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
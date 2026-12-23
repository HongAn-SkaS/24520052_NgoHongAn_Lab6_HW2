import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { buildUnifiedDiff } from '../lib/patch.js';
import { projectRoot, resolveInsideRoot } from '../lib/paths.js';
import { errorResult, okResult } from '../lib/result.js';

const ALLOWED_EXT = /\.(html?|tsx|jsx|vue|svelte)$/i;

const outputSchema = z.object({
  patchFile: z.string(),
  diff: z.string(),
  appliedToSource: z.literal(false),
});

export function registerProposeA11yPatch(server: McpServer): void {
  server.registerTool(
    'propose_a11y_patch',
    {
      title: 'Propose an accessibility patch',
      description:
        'MUTATING: writes a .patch file under .a11y-patches/ containing a unified diff for the given edits. Never modifies source files. Requires human approval.',
      inputSchema: z.object({
        filePath: z.string().describe('Source file relative to the project root (html, tsx, jsx, vue, svelte)'),
        edits: z
          .array(z.object({ oldText: z.string().min(1), newText: z.string() }))
          .min(1)
          .max(20),
        rationale: z.string().min(10).describe('Which WCAG criterion this fixes and why'),
      }),
      outputSchema,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async ({ filePath, edits, rationale }) => {
      try {
        const abs = resolveInsideRoot(filePath);
        if (!ALLOWED_EXT.test(abs)) return errorResult('Only html/tsx/jsx/vue/svelte files can be patched');

        const original = await fs.readFile(abs, 'utf8');
        const rel = path.relative(projectRoot(), abs).replaceAll('\\', '/');
        const diff = buildUnifiedDiff(rel, original, edits);

        const patchDir = resolveInsideRoot('.a11y-patches');
        await fs.mkdir(patchDir, { recursive: true });
        const patchPath = path.join(patchDir, `${Date.now()}-${path.basename(abs)}.patch`);
        await fs.writeFile(patchPath, `# ${rationale}\n${diff}`, 'utf8');

        return okResult({
          patchFile: path.relative(projectRoot(), patchPath).replaceAll('\\', '/'),
          diff,
          appliedToSource: false as const,
        });
      } catch (err) {
        return errorResult(`propose_a11y_patch failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
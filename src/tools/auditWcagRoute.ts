import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { auditAriaSnapshot } from '../lib/a11y.js';
import { assertAllowedUrl, captureAriaSnapshot } from '../lib/browser.js';
import { errorResult, okResult } from '../lib/result.js';

const outputSchema = z.object({
  url: z.string(),
  violationCount: z.number(),
  violations: z.array(
    z.object({ rule: z.string(), wcag: z.string(), role: z.string(), line: z.number(), snippet: z.string() }),
  ),
});

export function registerAuditWcagRoute(server: McpServer): void {
  server.registerTool(
    'audit_wcag_route',
    {
      title: 'Audit a route for WCAG issues',
      description:
        'Open a local web route with Playwright, read its accessibility tree and report unnamed controls, images without alt, and heading-order problems.',
      inputSchema: z.object({
        url: z.url().describe('Full URL of the route, e.g. http://127.0.0.1:3000/login'),
      }),
      outputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async ({ url }) => {
      try {
        const target = assertAllowedUrl(url);
        const snapshot = await captureAriaSnapshot(target);
        const violations = auditAriaSnapshot(snapshot);
        return okResult({ url: target.toString(), violationCount: violations.length, violations });
      } catch (err) {
        return errorResult(`audit_wcag_route failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    },
  );
}
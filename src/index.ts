import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './server.js';

serveStdio(() => createServer());
// stdout is reserved for JSON-RPC. Log to stderr only.
console.error('[webdev-qa] MCP server ready on stdio');
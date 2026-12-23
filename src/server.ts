import { McpServer } from '@modelcontextprotocol/server';
import { registerScanEnvSecrets } from './tools/scanEnvSecrets.js';
import { registerAuditWcagRoute } from './tools/auditWcagRoute.js';

export function createServer(): McpServer {
  const server = new McpServer({ name: 'webdev-qa-mcp-server', version: '1.0.0' });
  registerScanEnvSecrets(server);
  registerAuditWcagRoute(server);
  return server;
}
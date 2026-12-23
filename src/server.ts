import { McpServer } from '@modelcontextprotocol/server';
import { registerScanEnvSecrets } from './tools/scanEnvSecrets.js';

export function createServer(): McpServer {
  const server = new McpServer({ name: 'webdev-qa-mcp-server', version: '1.0.0' });
  registerScanEnvSecrets(server);
  return server;
}
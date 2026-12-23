import { McpServer } from '@modelcontextprotocol/server';

export function createServer(): McpServer {
  const server = new McpServer({ name: 'webdev-qa-mcp-server', version: '1.0.0' });
  // Tools are registered here in Steps 3-5.
  return server;
}
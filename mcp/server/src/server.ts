/** MCP server assembly for Cerebras. */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CerebrasClient } from "./cerebras-client.js";
import { logger } from "./logger.js";
import { registerAll, TOOL_NAMES } from "./tools.js";

export const SERVER_NAME = "cerebras-mcp";
export const SERVER_VERSION = "1.0.0";

export function createServer(client: CerebrasClient): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
  registerAll(server, client);
  logger.info("tools registered", { server: SERVER_NAME, version: SERVER_VERSION, tools: [...TOOL_NAMES] });
  return server;
}

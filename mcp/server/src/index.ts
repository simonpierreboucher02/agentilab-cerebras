#!/usr/bin/env node
/** Entrypoint for the Cerebras MCP server (stdio). Logs to stderr; stdout = JSON-RPC. */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadConfig } from "./config.js";
import { CerebrasClient } from "./cerebras-client.js";
import { createServer } from "./server.js";
import { logger } from "./logger.js";
import { registerSecret } from "./utils/sanitize.js";

async function main(): Promise<void> {
  const config = loadConfig();
  registerSecret(config.apiKey);
  const client = new CerebrasClient(config);
  const server = createServer(client);
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("server started", { transport: "stdio", baseUrl: config.baseUrl, timeoutMs: config.timeoutMs, maxRetries: config.maxRetries });
  const shutdown = (signal: string) => {
    logger.info("shutting down", { signal });
    void server.close().catch((err) => logger.error("error during shutdown", { error: String(err) })).finally(() => process.exit(0));
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}
main().catch((err) => { logger.error("fatal startup error", { error: err instanceof Error ? err.message : String(err) }); process.exit(1); });

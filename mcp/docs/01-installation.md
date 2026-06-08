---
title: Installation
---

# Installation

The Cerebras MCP server is a **stdio** MCP server written in TypeScript using `@modelcontextprotocol/sdk`. It communicates over stdin/stdout (JSON-RPC) and logs to stderr. Your MCP client (Claude Desktop, Claude Code, etc.) launches it as a child process.

## Requirements

- **Node.js >= 18** (the server uses the built-in global `fetch`, so no HTTP library is needed).
- A Cerebras API key — see [Configuration](02-configuration.md).

## Option A — Build from source

The server source lives in `server/`.

```bash
cd server
npm install        # installs @modelcontextprotocol/sdk and zod
npm run build      # tsc -> dist/
node dist/index.js # starts the server on stdio
```

After `npm run build`, the entrypoint is `dist/index.js` (also exposed as the `cerebras-mcp` bin). The process expects `CEREBRAS_API_KEY` (or `CEREBRAS_TOKEN`) in its environment and will exit immediately with a clear error if it is missing.

```bash
export CEREBRAS_API_KEY=YOUR_CEREBRAS_API_KEY
node dist/index.js
```

For local development without a build step:

```bash
npm run dev        # tsx src/index.ts
```

## Option B — Prebuilt bundle

A prebuilt, single-file ES module bundle is hosted at:

```
https://www.agentilab.ai/prebuilt/cerebras.mjs
```

Download it and run with Node — no `npm install` or build required:

```bash
curl -O https://www.agentilab.ai/prebuilt/cerebras.mjs
CEREBRAS_API_KEY=YOUR_CEREBRAS_API_KEY node cerebras.mjs
```

This is the simplest way to wire the server into an MCP client config: point `command` at `node` and `args` at the path to `cerebras.mjs` (or to `dist/index.js` if you built from source).

## Verifying the MCP handshake

When an MCP client connects, it performs the standard MCP handshake over stdio:

1. The client spawns the server process and opens the stdio transport.
2. The client sends an `initialize` request; the server responds with its capabilities (it advertises the `tools` capability).
3. The client sends `tools/list`; the server returns the four tools: `cerebras_chat`, `cerebras_completions`, `cerebras_models`, `cerebras_request`.
4. The client invokes a tool with `tools/call`.

On startup the server writes a structured log line to **stderr** (never stdout — stdout is reserved for the JSON-RPC channel):

```json
{"timestamp":"...","level":"info","message":"server started","meta":{"transport":"stdio","baseUrl":"https://api.cerebras.ai/v1","timeoutMs":60000,"maxRetries":3}}
```

Seeing this line confirms the config loaded and the server is ready. The server shuts down cleanly on `SIGINT`/`SIGTERM`.

To smoke-test that tools are registered, ask your agent to call `cerebras_models` — it should return the list of models your key can access.

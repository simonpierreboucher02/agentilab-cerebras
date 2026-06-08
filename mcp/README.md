---
title: Cerebras MCP Server
---

# Cerebras MCP Server

A production-ready [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server that exposes the **Cerebras Inference API** — ultra-fast, OpenAI-compatible chat and text completions running on the Cerebras Wafer-Scale Engine — to any MCP-capable agent (Claude Desktop, Claude Code, and other MCP clients).

This is a **stdio** server written in TypeScript on top of `@modelcontextprotocol/sdk`. It speaks JSON-RPC over stdin/stdout and logs to stderr. It authenticates to Cerebras with a Bearer token built internally from your API key — you never pass auth headers yourself.

The base URL already includes `/v1` (default `https://api.cerebras.ai/v1`), and the API is OpenAI-compatible, so request/response shapes match the OpenAI SDK.

## Tools

| Tool | Endpoint | Purpose |
|------|----------|---------|
| `cerebras_chat` | `POST /chat/completions` | Ultra-fast chat completion (instruct + reasoning models); tool calling, structured output, `reasoning_effort`. |
| `cerebras_completions` | `POST /completions` | Legacy text completion from a raw prompt. |
| `cerebras_models` | `GET /models` | List the models your API key can access. |
| `cerebras_request` | any (`GET`/`POST`) | Generic passthrough to any `/v1` endpoint. |

All four tools return their JSON response as pretty-printed text content. Errors are returned as MCP tool errors (`isError: true`) with a typed, key-redacted body — see [Error Handling](docs/05-error-handling.md).

## Quick install

```bash
cd server
npm install
npm run build
node dist/index.js          # speaks MCP over stdio
```

Requires Node.js **>= 18**. Set your key first:

```bash
export CEREBRAS_API_KEY=YOUR_CEREBRAS_API_KEY
```

A prebuilt single-file bundle is also available — no `npm install` needed:

```
https://www.agentilab.ai/prebuilt/cerebras.mjs
```

```bash
CEREBRAS_API_KEY=YOUR_CEREBRAS_API_KEY node cerebras.mjs
```

## Claude Desktop

Add this to `claude_desktop_config.json` (see [examples/claude-desktop-config.json](examples/claude-desktop-config.json)):

```json
{
  "mcpServers": {
    "cerebras": {
      "command": "node",
      "args": ["/absolute/path/to/server/dist/index.js"],
      "env": {
        "CEREBRAS_API_KEY": "YOUR_CEREBRAS_API_KEY"
      }
    }
  }
}
```

## Documentation map

| Doc | Contents |
|-----|----------|
| [01 — Installation](docs/01-installation.md) | Node requirement, build-from-source vs prebuilt bundle, MCP handshake. |
| [02 — Configuration](docs/02-configuration.md) | Environment variables, where to get an API key. |
| [03 — Tools Reference](docs/03-tools-reference.md) | Every tool with exact parameters, types, defaults, and examples. |
| [04 — Agent Usage](docs/04-agent-usage.md) | Patterns for driving the server effectively from an agent. |
| [05 — Error Handling](docs/05-error-handling.md) | Error shapes, typed codes, retries. |
| [06 — Troubleshooting](docs/06-troubleshooting.md) | Common failures and fixes. |

Worked examples: [fast-chat](examples/fast-chat.md), [tool-calling](examples/tool-calling.md).

## Note: the official Cerebras Code MCP server

Cerebras also publishes an **official, separate** MCP server focused on coding — [`github.com/Cerebras/cerebras-code-mcp`](https://github.com/Cerebras/cerebras-code-mcp). It provides a single `write` tool that edits/generates code files using Cerebras models.

This server is **different**: it is a general-purpose Cerebras Inference client exposing the four tools above (`cerebras_chat`, `cerebras_completions`, `cerebras_models`, `cerebras_request`). Use the official Code MCP if you want an opinionated code-editing tool; use this one if you want direct, OpenAI-compatible access to the inference API.

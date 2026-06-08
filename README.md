<div align="center">

# Cerebras

### Cerebras Inference is the fastest commercial LLM inference API, powered by the Wafer-Scale Engine (often ~2,000–3,000 tokens/sec). It is OpenAI-compatible: chat completions, text completions, and a model catalog (e.g. gpt-oss-120b, zai-glm-4.7, Llama and Qwen families), with tool calling, structured outputs, and reasoning models. Responses include a time_info performance block.

![Provider](https://img.shields.io/badge/provider-Cerebras-6E56CF)
![Docs](https://img.shields.io/badge/docs-10_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-4-22C55E)
![Skill](https://img.shields.io/badge/skill-4_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** AI Model Providers · LLM Gateways

**Tags:** `llm` `inference` `openai-compatible` `fast` `wafer-scale` `reasoning` `tool-calling` `cerebras` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**Cerebras** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 10 markdown pages |
| 🔌 **MCP server** | 4 tools · 17 TypeScript files |
| 🧠 **Agent skill** | 4 recipes · 3 prompts |
| 🗂️ **Total files** | 61 |
| 🔑 **Env vars** | `CEREBRAS_API_KEY` |
| 🛡️ **Auth** | Bearer token (Authorization header). Get a key at https://cloud.cerebras.ai. Works with the OpenAI SDK by setting base_url to https://api.cerebras.ai/v1. |
| 💳 **Pricing** | Free tier plus pay-as-you-go (Developer) and Enterprise tiers; per-model rate limits (RPM/TPM/TPD). Cerebras Code subscriptions for coding workloads. Check current rates in the Cerebras console. |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing Cerebras as agent tools:

`cerebras_chat` · `cerebras_completions` · `cerebras_models` · `cerebras_request`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use Cerebras effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set CEREBRAS_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://www.cerebras.ai
- 📖 Official docs: https://inference-docs.cerebras.ai
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com

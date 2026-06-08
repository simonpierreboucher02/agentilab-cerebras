---
title: Agent Usage
---

# Agent Usage

Patterns for driving the Cerebras MCP server effectively from an agent.

## 1. Discover models first

Model availability **varies by account and tier**, so never hard-code a model id. Call `cerebras_models` once at the start of a session and pick a `model` id from `data[].id`.

```json
// cerebras_models
{}
```

If a later call fails with `not_found_error` / `model_not_found`, re-run `cerebras_models` — the id you used is not enabled for your key.

## 2. Use `cerebras_chat` as the workhorse

For nearly all generation tasks — instruct models and reasoning models alike — use `cerebras_chat`. It supports the full OpenAI chat surface: multi-turn `messages`, sampling controls, tool calling, and structured output. (`cerebras_completions` exists only for legacy raw-prompt workflows.)

The tool always sets `stream: false`, so you get one complete JSON response per call — no streaming/event handling needed on the agent side.

## 3. Control cost and latency with `reasoning_effort`

For reasoning models (e.g. `gpt-oss-*`), `reasoning_effort` tunes how much the model "thinks":

- `low` — fastest, cheapest; good for simple tasks.
- `medium` — balanced.
- `high` — most thorough; slower and more tokens (reasoning tokens count against `max_completion_tokens`).
- `none` — used by some models (e.g. `zai-glm`) to disable reasoning.

The model's chain-of-thought comes back in `choices[].message.reasoning`, while the user-facing answer is in `choices[].message.content`. Read `content` for the answer; use `reasoning` only if you need to inspect the model's process.

## 4. Tool calling and structured output

- **Tool calling:** pass OpenAI-format `tools` and optionally `tool_choice`. The model may return `message.tool_calls`; execute them, append a `{role:"tool", ...}` message, and call `cerebras_chat` again. See [examples/tool-calling.md](../examples/tool-calling.md).
- **Structured output:** set `response_format` to `{type:"json_object"}` for free-form JSON, or `{type:"json_schema", json_schema:{...}}` to constrain output to a schema.

## 5. Lean on the speed advantage

Cerebras runs on the Wafer-Scale Engine and is among the fastest inference providers available, with very low time-to-first-token and high throughput. Each response carries a `time_info` block alongside `usage`, letting you measure queue/prompt/completion timing. This makes Cerebras well suited to latency-sensitive agent loops, multi-step reasoning chains, and high-volume batch calls — favor more, smaller `cerebras_chat` calls when it simplifies your control flow.

## 6. OpenAI-SDK equivalence

The API is OpenAI-compatible and the base URL includes `/v1`. Tool parameters map 1:1 to OpenAI Chat Completions / Completions fields, so prompt designs, message formats, tool schemas, and `response_format` objects you already use with the OpenAI SDK transfer directly. When you need an endpoint or parameter not surfaced by a dedicated tool, use `cerebras_request` as a raw passthrough (the `Authorization` header is still added for you).

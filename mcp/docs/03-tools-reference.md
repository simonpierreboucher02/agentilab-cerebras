---
title: Tools Reference
---

# Tools Reference

The server exposes four tools. Every tool returns its API response as pretty-printed JSON text content. On failure it returns an MCP tool error (`isError: true`) — see [Error Handling](05-error-handling.md).

Inputs are validated with Zod before any request is sent; invalid arguments produce a validation error and **no** HTTP call. Numeric fields are coerced from strings where applicable.

---

## `cerebras_chat`

Ultra-fast, OpenAI-compatible chat completion on the Cerebras Wafer-Scale Engine.

- **Endpoint:** `POST /chat/completions`
- **Streaming:** the tool always sends `stream: false` (it overrides any caller-supplied value), so a complete JSON response is returned.

### Parameters

| Param | Type | Required | Default | Constraints / notes |
|-------|------|----------|---------|---------------------|
| `model` | string | **Yes** | — | Non-empty model id, e.g. `gpt-oss-120b`, `zai-glm-4.7`. Call `cerebras_models` for what your key can access. |
| `messages` | array of objects | **Yes** | — | OpenAI-style messages, min 1. Each: `{ role: "system" \| "developer" \| "user" \| "assistant" \| "tool", content: ... }`. |
| `max_completion_tokens` | integer | No | — | `>= 1`. Max tokens to generate (includes reasoning tokens). **Preferred** over `max_tokens`. |
| `max_tokens` | integer | No | — | `>= 1`. Legacy alias for `max_completion_tokens`. |
| `temperature` | number | No | — | `0`–`2`. |
| `top_p` | number | No | — | `0`–`1`. |
| `stop` | string \| string[] | No | — | Up to 4 stop sequences. |
| `seed` | integer | No | — | Deterministic sampling seed. |
| `frequency_penalty` | number | No | — | `-2`–`2`. |
| `presence_penalty` | number | No | — | `-2`–`2`. |
| `n` | integer | No | — | `1`–`10`. Number of completions. |
| `reasoning_effort` | enum | No | — | One of `none`, `low`, `medium`, `high`. Reasoning budget for reasoning models (`gpt-oss`: `low`/`medium`/`high`; `zai-glm`: `none`). |
| `response_format` | object | No | — | Structured output: `{type:"json_object"}` or `{type:"json_schema", json_schema:{...}}`. |
| `tools` | array of objects | No | — | Function/tool definitions in OpenAI format. |
| `tool_choice` | string \| object | No | — | `"auto"`, `"none"`, `"required"`, or a `{type:"function", function:{name}}` object. |
| `logprobs` | boolean | No | — | Return log probabilities. |

### Notes

- **Reasoning models** (e.g. `gpt-oss-*`) return their chain-of-thought in `choices[].message.reasoning`, separate from the final `content`. Tune cost/latency with `reasoning_effort`.
- The response includes a Cerebras **`time_info`** performance block (queue/prompt/completion timing) in addition to the standard `usage` token counts.

### Example arguments

```json
{
  "model": "gpt-oss-120b",
  "messages": [
    { "role": "system", "content": "You are concise." },
    { "role": "user", "content": "Name three primary colors." }
  ],
  "max_completion_tokens": 64,
  "temperature": 0.2,
  "reasoning_effort": "low"
}
```

### Abridged result

```json
{
  "id": "chatcmpl-...",
  "object": "chat.completion",
  "model": "gpt-oss-120b",
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "Red, blue, and yellow.",
        "reasoning": "The user asked for three primary colors..."
      }
    }
  ],
  "usage": { "prompt_tokens": 24, "completion_tokens": 9, "total_tokens": 33 },
  "time_info": { "queue_time": 0.0001, "prompt_time": 0.002, "completion_time": 0.004, "total_time": 0.03 }
}
```

---

## `cerebras_completions`

Legacy OpenAI-compatible text completion from a raw prompt. Prefer `cerebras_chat` for instruct/reasoning models.

- **Endpoint:** `POST /completions`

### Parameters

| Param | Type | Required | Default | Constraints / notes |
|-------|------|----------|---------|---------------------|
| `model` | string | **Yes** | — | Non-empty model id. |
| `prompt` | string \| string[] | **Yes** | — | Prompt text, or an array of prompts. |
| `max_tokens` | integer | No | — | `>= 1`. |
| `temperature` | number | No | — | `0`–`1.5`. |
| `top_p` | number | No | — | `0`–`1`. |
| `stop` | string \| string[] | No | — | Stop sequences. |
| `seed` | integer | No | — | Deterministic sampling seed. |
| `echo` | boolean | No | — | Include the prompt in the output. |

### Example arguments

```json
{
  "model": "llama-3.3-70b",
  "prompt": "The capital of France is",
  "max_tokens": 8,
  "temperature": 0
}
```

### Abridged result

```json
{
  "id": "cmpl-...",
  "object": "text_completion",
  "model": "llama-3.3-70b",
  "choices": [ { "index": 0, "text": " Paris.", "finish_reason": "stop" } ],
  "usage": { "prompt_tokens": 5, "completion_tokens": 2, "total_tokens": 7 }
}
```

---

## `cerebras_models`

List the models your API key can access.

- **Endpoint:** `GET /models`
- **Parameters:** none.

Model availability **varies by account and tier** — always call this first to discover valid `model` ids before using `cerebras_chat` or `cerebras_completions`.

### Example arguments

```json
{}
```

### Abridged result

```json
{
  "object": "list",
  "data": [
    { "id": "gpt-oss-120b", "object": "model", "owned_by": "Cerebras" },
    { "id": "zai-glm-4.7", "object": "model", "owned_by": "Cerebras" },
    { "id": "llama-3.3-70b", "object": "model", "owned_by": "Meta" }
  ]
}
```

---

## `cerebras_request`

Generic passthrough — call **any** Cerebras `/v1` endpoint not covered by a dedicated tool. The `Authorization` header is added automatically.

- **Endpoint:** whatever you specify (relative to the `/v1` base).

### Parameters

| Param | Type | Required | Default | Constraints / notes |
|-------|------|----------|---------|---------------------|
| `method` | enum | No | `POST` | `GET` or `POST`. |
| `path` | string | **Yes** | — | Endpoint path **after** the `/v1` base, e.g. `/chat/completions`, `/models`. Must start with `/` and contain only URL-safe path characters (`[A-Za-z0-9._/-]`), length 1–200. |
| `body` | object | No | — | JSON request body (for `POST`). |

### Example arguments

```json
{
  "method": "POST",
  "path": "/chat/completions",
  "body": {
    "model": "gpt-oss-120b",
    "messages": [ { "role": "user", "content": "ping" } ],
    "max_completion_tokens": 16
  }
}
```

The result is the raw JSON returned by the endpoint, pretty-printed.

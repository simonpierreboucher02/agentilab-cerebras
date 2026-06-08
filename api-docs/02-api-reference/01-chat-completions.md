---
title: Chat Completions
---

# Chat Completions

```
POST https://api.cerebras.ai/v1/chat/completions
```

The primary endpoint. OpenAI-compatible: it accepts a list of role-tagged messages and returns a `chat.completion`. Supports streaming, tool calling, structured outputs, and reasoning.

**Headers**

```
Authorization: Bearer YOUR_CEREBRAS_API_KEY
Content-Type: application/json
```

## Request Parameters

| Parameter                 | Type            | Description                                                                                  |
|---------------------------|-----------------|----------------------------------------------------------------------------------------------|
| `model`                   | string (req)    | Model ID, e.g. `gpt-oss-120b`. Call `GET /v1/models` for your available IDs.                 |
| `messages`                | array (req)     | Conversation messages (see roles below).                                                     |
| `max_completion_tokens`   | integer         | **Preferred.** Max tokens to generate (includes reasoning tokens for reasoning models).      |
| `max_tokens`              | integer         | **Legacy** alias of `max_completion_tokens`. Prefer `max_completion_tokens`.                 |
| `temperature`             | number          | Sampling temperature, **0–2**. Higher = more random. Default 1.                              |
| `top_p`                   | number          | Nucleus sampling, 0–1. Use instead of `temperature`, not both.                               |
| `stop`                    | string \| array | Up to **4** stop sequences. Generation halts before emitting them.                           |
| `seed`                    | integer         | Best-effort deterministic sampling. Same seed + params → near-identical output.              |
| `n`                       | integer         | Number of completions to generate. Default 1.                                                |
| `frequency_penalty`       | number          | −2.0 to 2.0. Penalizes tokens by existing frequency.                                         |
| `presence_penalty`        | number          | −2.0 to 2.0. Penalizes tokens that have appeared at all.                                      |
| `stream`                  | boolean         | If `true`, stream Server-Sent Events of `chat.completion.chunk` objects.                     |
| `tools`                   | array           | Tool/function definitions the model may call.                                                |
| `tool_choice`             | string \| object| `auto`, `none`, `required`, or a specific function.                                          |
| `parallel_tool_calls`     | boolean         | Allow multiple tool calls in one turn. Default `true`.                                        |
| `response_format`         | object          | `{"type":"json_object"}` or `{"type":"json_schema","json_schema":{...}}`.                    |
| `reasoning_effort`        | string          | Reasoning models only: `none` / `low` / `medium` / `high`.                                    |
| `logprobs`                | boolean         | Return log probabilities of output tokens.                                                   |
| `top_logprobs`            | integer         | 0–20. Most likely tokens per position (requires `logprobs: true`).                           |
| `prompt_cache_key`        | string          | Opaque key to improve cache routing for repeated prompts.                                    |
| `service_tier`            | string          | Service tier selector (e.g. `auto`, `default`).                                              |

### Message roles

`messages` is an ordered array. Each item has a `role` and `content`:

- **`system`** — global instructions / persona.
- **`developer`** — developer instructions (treated similarly to system; takes precedence over user).
- **`user`** — end-user input.
- **`assistant`** — prior model turns; may include `tool_calls`.
- **`tool`** — a tool/function result, referencing `tool_call_id`.

```json
[
  {"role": "system", "content": "You are a helpful assistant."},
  {"role": "user", "content": "What is the capital of France?"}
]
```

## Response Object — `chat.completion`

```json
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1780595565,
  "model": "gpt-oss-120b",
  "system_fingerprint": "fp_xxxxxxxx",
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "PONG",
        "reasoning": "The user asked me to reply with PONG."
      }
    }
  ],
  "usage": {
    "prompt_tokens": 73,
    "completion_tokens": 20,
    "total_tokens": 93,
    "completion_tokens_details": {"reasoning_tokens": 17}
  },
  "time_info": {
    "queue_time": 0.001,
    "prompt_time": 0.002,
    "completion_time": 0.011,
    "total_time": 0.015
  }
}
```

| Field                                       | Description                                                          |
|---------------------------------------------|----------------------------------------------------------------------|
| `id`                                        | Completion ID.                                                       |
| `object`                                    | `chat.completion` (or `chat.completion.chunk` when streaming).       |
| `created`                                   | Unix timestamp (seconds).                                            |
| `model`                                     | Model that served the request.                                       |
| `system_fingerprint`                        | Backend configuration fingerprint.                                   |
| `choices[].index`                           | Position in the `choices` array.                                     |
| `choices[].finish_reason`                   | `stop`, `length`, `tool_calls`, `content_filter`.                    |
| `choices[].message.content`                 | The assistant's text (may be `null` on a tool call).                 |
| `choices[].message.reasoning`               | **Reasoning models only** — the model's chain of thought.            |
| `choices[].message.tool_calls`              | Tool calls requested by the model.                                   |
| `usage.prompt_tokens`                       | Input tokens.                                                        |
| `usage.completion_tokens`                   | Generated tokens (includes reasoning tokens).                        |
| `usage.total_tokens`                        | Sum.                                                                 |
| `usage.completion_tokens_details.reasoning_tokens` | Tokens spent on internal reasoning.                           |
| `time_info`                                 | Cerebras server-side timing in seconds (see below).                  |

### `time_info`

```json
"time_info": {"queue_time": 0.001, "prompt_time": 0.002, "completion_time": 0.011, "total_time": 0.015}
```

Output throughput = `usage.completion_tokens / time_info.completion_time`.

## Streaming

Set `stream: true` to receive incremental `chat.completion.chunk` events as SSE. Each chunk carries a `choices[].delta`. The final event is `data: [DONE]`.

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "Count to five."}],
    "stream": true
  }'
```

```
data: {"id":"chatcmpl-...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant","content":"One"}}]}

data: {"id":"chatcmpl-...","object":"chat.completion.chunk","choices":[{"index":0,"delta":{"content":", two"}}]}

data: [DONE]
```

## Tool Calling

Define tools, let the model decide when to call them, then feed results back as `tool` messages.

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "What is the weather in Paris?"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": {"city": {"type": "string"}},
          "required": ["city"]
        }
      }
    }],
    "tool_choice": "auto"
  }'
```

When the model decides to call a tool, `finish_reason` is `tool_calls` and the message carries:

```json
{
  "role": "assistant",
  "content": null,
  "tool_calls": [
    {
      "id": "call_abc123",
      "type": "function",
      "function": {"name": "get_weather", "arguments": "{\"city\":\"Paris\"}"}
    }
  ]
}
```

You then append the assistant message and a matching `tool` message and call again:

```json
{"role": "tool", "tool_call_id": "call_abc123", "content": "{\"temp_c\": 18, \"sky\": \"clear\"}"}
```

See the full loop in [Tool Calling recipe](../06-recipes/02-tool-calling.md).

## Structured Outputs

Force valid JSON with `response_format`.

- **`json_object`** — any valid JSON object.
- **`json_schema`** — JSON conforming to a supplied schema (set `strict: true` for strict validation).

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "Give me a person named Ada, age 36."}],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "person",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {"name": {"type": "string"}, "age": {"type": "integer"}},
          "required": ["name", "age"],
          "additionalProperties": false
        }
      }
    }
  }'
```

See [Structured Output recipe](../06-recipes/03-structured-output.md).

## Reasoning Models

`gpt-oss-120b` and `zai-glm-4.7` are reasoning models. Use `reasoning_effort` to trade latency/cost against thoroughness:

| Value    | Behavior                                          |
|----------|---------------------------------------------------|
| `none`   | Minimal/no internal reasoning (fastest).          |
| `low`    | Light reasoning.                                  |
| `medium` | Balanced (default for most reasoning models).     |
| `high`   | Deep reasoning, most thorough, more tokens.       |

The chain of thought is returned in `message.reasoning`, and tokens consumed appear in `usage.completion_tokens_details.reasoning_tokens` (counted within `completion_tokens`). Budget `max_completion_tokens` accordingly.

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "If a train travels 60 km in 45 minutes, what is its speed in km/h?"}],
    "reasoning_effort": "medium"
  }'
```

See [Reasoning recipe](../06-recipes/04-reasoning.md).

## Errors

Error bodies are **flat** (not nested in an `error` object):

```json
{"message": "...", "type": "...", "param": "...", "code": "..."}
```

See [Performance & Errors](../03-performance-and-errors.md) for the full table.

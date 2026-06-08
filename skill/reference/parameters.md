---
title: Parameters
---

# Parameters

Cerebras is **OpenAI-compatible**. Base URL `https://api.cerebras.ai/v1`, auth `Authorization: Bearer YOUR_CEREBRAS_API_KEY`.

## Auth

- Header: `Authorization: Bearer <key>`.
- Source the key from env `CEREBRAS_API_KEY` (alias `CEREBRAS_TOKEN`). **Never hardcode it.** Use `YOUR_CEREBRAS_API_KEY` in examples.

## `cerebras_chat` / `POST /chat/completions`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | **Required.** Id from `cerebras_models`. |
| `messages` | array | **Required.** `[{role, content}]`; roles `system`/`developer`/`user`/`assistant`/`tool`. |
| `max_completion_tokens` | int | **Preferred** output cap; includes reasoning tokens. |
| `max_tokens` | int | Legacy alias for `max_completion_tokens`. |
| `temperature` | number | 0–2. Use `0` for deterministic. |
| `top_p` | number | 0–1. |
| `stop` | string \| string[] | Up to 4 stop sequences. |
| `seed` | int | Deterministic sampling seed (pair with `temperature: 0`). |
| `frequency_penalty` | number | −2..2. |
| `presence_penalty` | number | −2..2. |
| `n` | int | 1–10 completions. |
| `reasoning_effort` | enum | `none`/`low`/`medium`/`high` — reasoning models only. |
| `response_format` | object | `{type:"json_object"}` or `{type:"json_schema", json_schema:{...}}`. |
| `tools` | array | OpenAI function/tool definitions. |
| `tool_choice` | string \| object | `auto` / `none` / `{type:"function",function:{name}}`. |
| `logprobs` | bool | Return token logprobs. |

### Response shape

```json
{
  "id": "chatcmpl-...",
  "model": "gpt-oss-120b",
  "choices": [{
    "index": 0,
    "message": { "role": "assistant", "content": "...", "reasoning": "..." },
    "finish_reason": "stop"
  }],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 },
  "time_info": { "queue_time": 0.0, "prompt_time": 0.0, "completion_time": 0.0, "total_time": 0.0 }
}
```

- `message.reasoning` is present for reasoning models — it is **not** the final answer.
- `time_info` lets you compute tok/s; see [speed-and-limits.md](speed-and-limits.md).

## `cerebras_completions` / `POST /completions`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | **Required.** |
| `prompt` | string \| string[] | **Required.** |
| `max_tokens` | int | Output cap. |
| `temperature` | number | 0–1.5. |
| `top_p` | number | 0–1. |
| `stop` | string \| string[] | Stop sequences. |
| `seed` | int | Deterministic seed. |
| `echo` | bool | Include the prompt in the output. |

Prefer `cerebras_chat` for instruct/reasoning models; `cerebras_completions` is legacy.

## OpenAI-SDK drop-in

```python
from openai import OpenAI
client = OpenAI(base_url="https://api.cerebras.ai/v1", api_key="YOUR_CEREBRAS_API_KEY")
r = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Explain MCP in one sentence."}],
    max_completion_tokens=128,
    temperature=0,
    seed=42,
)
print(r.choices[0].message.content)
```

The official `cerebras_cloud_sdk` Python package also exists, but the OpenAI SDK with a custom `base_url` is the simplest portable path.

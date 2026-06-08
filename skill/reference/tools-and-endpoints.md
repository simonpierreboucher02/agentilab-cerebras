---
title: Tools and Endpoints
---

# Tools and Endpoints

The companion MCP server exposes **4 tools**. Each maps to an OpenAI-compatible REST endpoint under the base URL `https://api.cerebras.ai/v1`, called with `Authorization: Bearer YOUR_CEREBRAS_API_KEY`.

## The 4 tools

| Tool | Purpose | Key params | REST endpoint |
|------|---------|-----------|---------------|
| `cerebras_chat` | Primary: chat, reasoning, tool calling, structured output | `model`, `messages`, `max_completion_tokens`, `temperature`, `top_p`, `stop`, `seed`, `reasoning_effort`, `response_format`, `tools`, `tool_choice`, `n` | `POST /chat/completions` |
| `cerebras_completions` | Legacy text completion | `model`, `prompt`, `max_tokens`, `temperature`, `top_p`, `stop`, `seed`, `echo` | `POST /completions` |
| `cerebras_models` | List models the key can access | *(none)* | `GET /models` |
| `cerebras_request` | Generic passthrough to any `/v1` endpoint | `path` (after `/v1`), `method` (default `POST`), `body` | any |

Notes:

- `cerebras_chat` is the tool you'll use 95% of the time. Prefer it over `cerebras_completions` for all instruct/reasoning models.
- `cerebras_models` takes **no arguments** and returns `{ data: [{ id, owned_by, ... }] }`. Availability varies by account/tier.
- `cerebras_request` is the escape hatch for endpoints not wrapped by a dedicated tool. `path` must start with `/` (e.g. `/chat/completions`, `/models`). The Authorization header is added automatically by the server.

## REST equivalents

```bash
# List models
curl https://api.cerebras.ai/v1/models \
  -H "Authorization: Bearer $CEREBRAS_API_KEY"

# Chat completion
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer $CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role":"user","content":"Hello"}],
    "max_completion_tokens": 256
  }'
```

## OpenAI SDK drop-in

```python
from openai import OpenAI
client = OpenAI(
    base_url="https://api.cerebras.ai/v1",
    api_key="YOUR_CEREBRAS_API_KEY",  # from env CEREBRAS_API_KEY
)
resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Hello"}],
    max_completion_tokens=256,
)
```

The response is OpenAI-shaped (`id`, `model`, `choices[].message`, `usage`) **plus** a Cerebras `time_info` block — see [speed-and-limits.md](speed-and-limits.md).

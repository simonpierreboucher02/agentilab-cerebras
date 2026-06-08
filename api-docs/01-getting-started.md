---
title: Getting Started
---

# Getting Started with Cerebras Inference

This guide takes you from zero to your first ultra-fast completion in a few minutes.

## 1. Get an API Key

1. Sign up / log in at the Cerebras Cloud console: **https://cloud.cerebras.ai**
2. Create an API key in the API Keys section.
3. Copy it once — you won't be able to view it again. Store it in an environment variable:

```bash
export CEREBRAS_API_KEY="YOUR_CEREBRAS_API_KEY"
```

The base URL for all requests is:

```
https://api.cerebras.ai/v1
```

Authenticate every request with `Authorization: Bearer YOUR_CEREBRAS_API_KEY`.

## 2. Your First Chat Completion

### curl

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer $CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [
      {"role": "system", "content": "You are a concise assistant."},
      {"role": "user", "content": "Name three primary colors."}
    ],
    "max_completion_tokens": 100
  }'
```

### OpenAI Python SDK (point `base_url` at Cerebras)

Because the API is OpenAI-compatible, the official `openai` package works unchanged apart from `base_url`:

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_CEREBRAS_API_KEY",   # or os.environ["CEREBRAS_API_KEY"]
    base_url="https://api.cerebras.ai/v1",
)

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[
        {"role": "system", "content": "You are a concise assistant."},
        {"role": "user", "content": "Name three primary colors."},
    ],
    max_completion_tokens=100,
)

print(resp.choices[0].message.content)
```

### First-party `cerebras-cloud-sdk` — Python

```bash
pip install cerebras-cloud-sdk
```

```python
import os
from cerebras.cloud.sdk import Cerebras

client = Cerebras(api_key=os.environ["CEREBRAS_API_KEY"])

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Name three primary colors."}],
)

print(resp.choices[0].message.content)
# Server-side timing is on the response:
print(resp.time_info)
```

### First-party `cerebras-cloud-sdk` — JavaScript / TypeScript

```bash
npm install @cerebras/cerebras_cloud_sdk
```

```javascript
import Cerebras from "@cerebras/cerebras_cloud_sdk";

const client = new Cerebras({ apiKey: process.env.CEREBRAS_API_KEY });

const resp = await client.chat.completions.create({
  model: "gpt-oss-120b",
  messages: [{ role: "user", content: "Name three primary colors." }],
});

console.log(resp.choices[0].message.content);
```

## 3. List the Models You Can Use

```bash
curl https://api.cerebras.ai/v1/models \
  -H "Authorization: Bearer $CEREBRAS_API_KEY"
```

```json
{
  "object": "list",
  "data": [
    {"id": "gpt-oss-120b", "object": "model", "created": 0, "owned_by": "Cerebras"},
    {"id": "zai-glm-4.7", "object": "model", "created": 0, "owned_by": "Cerebras"}
  ]
}
```

> **Availability varies by account.** Standard self-serve accounts typically see `gpt-oss-120b` and `zai-glm-4.7`. Other models (Llama 3.1/3.3, Llama 4, Qwen-3, etc.) are exposed through dedicated or partner allocations. **Always call `GET /v1/models` with your own key** before hardcoding a model name.

## 4. Speed & `time_info`

Cerebras runs on the Wafer-Scale Engine and typically generates **~2,000–3,000 tokens/second**. Every completion response includes a `time_info` block (seconds):

```json
"time_info": {
  "queue_time": 0.001,
  "prompt_time": 0.002,
  "completion_time": 0.011,
  "total_time": 0.015
}
```

To measure output throughput:

```
tokens_per_second = usage.completion_tokens / time_info.completion_time
```

## Next Steps

- [Chat Completions reference](02-api-reference/01-chat-completions.md) — every parameter explained.
- [Fast chat & measuring tok/s](06-recipes/01-fast-chat.md)
- [Tool calling](06-recipes/02-tool-calling.md), [Structured output](06-recipes/03-structured-output.md), [Reasoning](06-recipes/04-reasoning.md)

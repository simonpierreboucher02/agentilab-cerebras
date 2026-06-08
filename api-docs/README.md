---
title: Cerebras Inference API
---

# Cerebras Inference API

Cerebras provides the **fastest OpenAI-compatible inference** available today. Running on the **Wafer-Scale Engine (WSE)**, the API delivers token throughput in the range of **~2,000–3,000 tokens/second** — roughly an order of magnitude faster than typical GPU-based inference — while exposing the familiar OpenAI Chat Completions interface.

Because the API is OpenAI-compatible, you can use it with the official OpenAI SDK simply by pointing `base_url` at `https://api.cerebras.ai/v1`, or use the first-party `cerebras-cloud-sdk` for Python and JavaScript.

## Base URL & Authentication

```
https://api.cerebras.ai/v1
```

All requests authenticate with a bearer token:

```
Authorization: Bearer YOUR_CEREBRAS_API_KEY
```

Get your API key from the Cerebras Cloud console at **https://cloud.cerebras.ai**. Never commit a key to source control or share it in plaintext — store it in an environment variable such as `CEREBRAS_API_KEY`.

## The Three Endpoints

| Method | Path                   | Purpose                                              |
|--------|------------------------|------------------------------------------------------|
| `POST` | `/v1/chat/completions` | Chat-style completions (primary endpoint).           |
| `POST` | `/v1/completions`      | Legacy text completions (prompt in, text out).       |
| `GET`  | `/v1/models`           | List the models available to **your** account.       |

## Quick Start

### Chat completion (curl)

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [
      {"role": "user", "content": "Reply with the single word: PONG"}
    ]
  }'
```

Response (truncated):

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
      "message": {"role": "assistant", "content": "PONG", "reasoning": "..."}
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

### List your models (curl)

```bash
curl https://api.cerebras.ai/v1/models \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY"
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

> **Availability varies by account.** The exact set of models you can call depends on your tier and any dedicated/partner allocations. Always call `GET /v1/models` with your own key to see your real lineup — do not hardcode a model name without checking.

## The `time_info` Performance Block

Every chat and text completion response includes a Cerebras-specific `time_info` object reporting server-side timing in **seconds**:

```json
"time_info": {
  "queue_time": 0.001,
  "prompt_time": 0.002,
  "completion_time": 0.011,
  "total_time": 0.015
}
```

| Field             | Meaning                                                        |
|-------------------|----------------------------------------------------------------|
| `queue_time`      | Time the request waited in queue before processing.            |
| `prompt_time`     | Time to process (prefill) the prompt tokens.                   |
| `completion_time` | Time spent generating completion tokens.                       |
| `total_time`      | End-to-end server-side time.                                   |

Compute output throughput as `completion_tokens / completion_time`. See [Performance & Errors](03-performance-and-errors.md).

## Reasoning Models

Some models — notably **`gpt-oss-120b`** and **`zai-glm-4.7`** — are **reasoning models**. They emit an internal chain of thought, returned separately as `message.reasoning`, and report `reasoning_tokens` under `usage.completion_tokens_details`. Control the depth with `reasoning_effort` (`none` / `low` / `medium` / `high`). See [Reasoning](06-recipes/04-reasoning.md).

## Error Shape (FLAT)

Cerebras error bodies are **flat** — the fields live at the top level and are **not** wrapped in an `error` object:

```json
{
  "message": "Model llama3.1-8b does not exist or you do not have access to it.",
  "type": "not_found_error",
  "param": "model",
  "code": "model_not_found"
}
```

Errors arrive with the corresponding HTTP status code:

| Status | Typical `code`                  | Cause                                            |
|--------|---------------------------------|--------------------------------------------------|
| 401    | (auth)                          | Missing or invalid API key.                      |
| 404    | `model_not_found`               | Model name unknown or not accessible to you.     |
| 400    | (varies)                        | Invalid request — `type: invalid_request_error`. |
| 429    | (rate limit)                    | RPM / TPM / TPD limit exceeded.                  |
| 5xx    | —                               | Transient server error; retry with backoff.      |

See the full table and retry guidance in [Performance & Errors](03-performance-and-errors.md).

## Rate Limits

Limits are enforced **per model** along three axes — **RPM** (requests/min), **TPM** (tokens/min), and **TPD** (tokens/day) — and **whichever limit is hit first** applies. Free and developer tiers differ substantially:

| Tier      | Model         | RPM   | TPM   | TPD  |
|-----------|---------------|-------|-------|------|
| Free      | gpt-oss-120b  | 5     | 30K   | 1M   |
| Free      | zai-glm-4.7   | 5     | 30K   | 1M   |
| Developer | gpt-oss-120b  | 1,000 | 1M    | —    |
| Developer | zai-glm-4.7   | 500   | 500K  | —    |

Responses carry `x-ratelimit-*` headers so you can track remaining quota. Details in [Performance & Errors](03-performance-and-errors.md).

## Table of Contents

1. [Getting Started](01-getting-started.md)
2. API Reference
   - [Chat Completions](02-api-reference/01-chat-completions.md)
   - [Completions](02-api-reference/02-completions.md)
   - [Models](02-api-reference/03-models.md)
3. [Performance & Errors](03-performance-and-errors.md)
4. Recipes
   - [Fast Chat & Measuring tok/s](06-recipes/01-fast-chat.md)
   - [Tool Calling](06-recipes/02-tool-calling.md)
   - [Structured Output](06-recipes/03-structured-output.md)
   - [Reasoning](06-recipes/04-reasoning.md)

---
title: Completions
---

# Completions (Legacy Text Completions)

```
POST https://api.cerebras.ai/v1/completions
```

The legacy text-completion endpoint: send a raw `prompt` string, get raw `text` back. For most use cases prefer [Chat Completions](01-chat-completions.md); use this when you need raw prompt/text semantics, `echo`, or token-level controls.

**Headers**

```
Authorization: Bearer YOUR_CEREBRAS_API_KEY
Content-Type: application/json
```

## Request Parameters

| Parameter           | Type            | Description                                                              |
|---------------------|-----------------|--------------------------------------------------------------------------|
| `model`             | string (req)    | Model ID. Call `GET /v1/models` for available IDs.                       |
| `prompt`            | string \| array | The prompt(s) to complete.                                               |
| `max_tokens`        | integer         | Maximum tokens to generate.                                              |
| `min_tokens`        | integer         | Minimum tokens to generate before allowing a stop.                       |
| `temperature`       | number          | Sampling temperature, **0–1.5**. Default 1.                              |
| `top_p`             | number          | Nucleus sampling, 0–1.                                                    |
| `stop`              | string \| array | Up to 4 stop sequences.                                                  |
| `seed`              | integer         | Best-effort deterministic sampling.                                      |
| `stream`            | boolean         | Stream the completion as SSE chunks.                                     |
| `echo`              | boolean         | If `true`, prepend the prompt to the returned text.                      |
| `return_raw_tokens` | boolean         | If `true`, return raw token IDs instead of decoded text.                 |
| `logprobs`          | integer         | Include log probabilities for the top N tokens per position.             |

> Note the temperature range here is **0–1.5**, narrower than the chat endpoint's 0–2.

## Example

```bash
curl https://api.cerebras.ai/v1/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "prompt": "The three primary colors are",
    "max_tokens": 20,
    "temperature": 0.2
  }'
```

## Response Object — `text_completion`

```json
{
  "id": "cmpl-abc123",
  "object": "text_completion",
  "created": 1780595565,
  "model": "gpt-oss-120b",
  "system_fingerprint": "fp_xxxxxxxx",
  "choices": [
    {
      "index": 0,
      "text": " red, blue, and yellow.",
      "finish_reason": "stop",
      "logprobs": null
    }
  ],
  "usage": {
    "prompt_tokens": 6,
    "completion_tokens": 8,
    "total_tokens": 14
  },
  "time_info": {
    "queue_time": 0.001,
    "prompt_time": 0.001,
    "completion_time": 0.004,
    "total_time": 0.006
  }
}
```

| Field                       | Description                                            |
|-----------------------------|--------------------------------------------------------|
| `choices[].text`            | The generated text.                                    |
| `choices[].finish_reason`   | `stop` or `length`.                                    |
| `choices[].logprobs`        | Token log probabilities if `logprobs` was set.         |
| `usage`                     | Token accounting.                                      |
| `time_info`                 | Cerebras server-side timing (seconds).                 |

Compute throughput as `usage.completion_tokens / time_info.completion_time`.

## Errors

Flat error bodies, same shape as the chat endpoint — see [Performance & Errors](../03-performance-and-errors.md).

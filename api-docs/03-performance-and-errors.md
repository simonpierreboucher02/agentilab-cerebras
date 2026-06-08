---
title: Performance & Errors
---

# Performance & Errors

## The Wafer-Scale Engine Speed Story

Cerebras runs inference on the **Wafer-Scale Engine (WSE)** — a single chip the size of a silicon wafer that keeps an entire model's weights in on-chip memory, eliminating the off-chip memory bottleneck that limits GPU inference. The practical result: token generation in the range of **~2,000–3,000 tokens/second**, roughly an order of magnitude faster than typical GPU-based serving, at the same OpenAI-compatible interface.

### Reading `time_info` to measure tok/s

Every chat and text completion response includes a `time_info` block (all values in **seconds**):

```json
"time_info": {
  "queue_time": 0.001,
  "prompt_time": 0.002,
  "completion_time": 0.011,
  "total_time": 0.015
}
```

| Field             | Meaning                                                   |
|-------------------|-----------------------------------------------------------|
| `queue_time`      | Wait in queue before processing began.                    |
| `prompt_time`     | Prefill time for the prompt tokens.                       |
| `completion_time` | Generation time for completion tokens.                    |
| `total_time`      | End-to-end server-side time.                              |

**Output throughput:**

```
output_tok_per_s = usage.completion_tokens / time_info.completion_time
```

**Prefill throughput:**

```
prompt_tok_per_s = usage.prompt_tokens / time_info.prompt_time
```

Worked example (from the sample above): `20 / 0.011 ≈ 1,818 tok/s` of output generation. Note `total_time` is server-side; wall-clock latency for your client also includes network round-trip.

## Rate Limits

Limits are enforced **per model** along three axes, and **whichever limit is hit first** triggers a `429`:

- **RPM** — requests per minute
- **TPM** — tokens per minute
- **TPD** — tokens per day

### Free tier

| Model         | RPM | TPM  | TPD |
|---------------|-----|------|-----|
| `gpt-oss-120b`| 5   | 30K  | 1M  |
| `zai-glm-4.7` | 5   | 30K  | 1M  |

### Developer tier

| Model         | RPM   | TPM  | TPD       |
|---------------|-------|------|-----------|
| `gpt-oss-120b`| 1,000 | 1M   | (no daily cap) |
| `zai-glm-4.7` | 500   | 500K | (no daily cap) |

> Limits vary by model and tier and may change. Check your account in the Cerebras Cloud console for authoritative values.

### Rate-limit headers

Responses include `x-ratelimit-*` headers so you can track and pace usage:

| Header                                | Meaning                                  |
|---------------------------------------|------------------------------------------|
| `x-ratelimit-limit-requests`          | RPM cap.                                  |
| `x-ratelimit-remaining-requests`      | Requests left in the current window.      |
| `x-ratelimit-reset-requests`          | Time until the request window resets.     |
| `x-ratelimit-limit-tokens`            | TPM cap.                                  |
| `x-ratelimit-remaining-tokens`        | Tokens left in the current window.        |
| `x-ratelimit-reset-tokens`            | Time until the token window resets.       |

## Error Format (FLAT)

Cerebras error bodies are **flat** — fields are at the top level, **not** wrapped in an `error` object:

```json
{
  "message": "Model llama3.1-8b does not exist or you do not have access to it.",
  "type": "not_found_error",
  "param": "model",
  "code": "model_not_found"
}
```

| Field     | Description                                            |
|-----------|--------------------------------------------------------|
| `message` | Human-readable error description.                      |
| `type`    | Error category, e.g. `not_found_error`, `invalid_request_error`. |
| `param`   | The offending parameter, when applicable (else `null`).|
| `code`    | Machine-readable code, e.g. `model_not_found`.         |

### Error table

| HTTP | `type`                   | `code` (example)    | Cause / meaning                                          |
|------|--------------------------|---------------------|----------------------------------------------------------|
| 400  | `invalid_request_error`  | (varies)            | Malformed request, bad/out-of-range parameter.           |
| 401  | (auth error)             | (auth)              | Missing or invalid API key.                              |
| 404  | `not_found_error`        | `model_not_found`   | Model name unknown or not accessible to your account.    |
| 429  | (rate limit error)       | (rate limit)        | RPM / TPM / TPD limit hit. Inspect `x-ratelimit-*`.      |
| 5xx  | (server error)           | —                   | Transient backend error.                                 |

### Examples

**401 — bad key**

```json
{"message": "Wrong API Key", "type": "authentication_error", "param": null, "code": "wrong_api_key"}
```

**404 — model not found**

```json
{"message": "Model llama3.1-8b does not exist or you do not have access to it.", "type": "not_found_error", "param": "model", "code": "model_not_found"}
```

## Retry Guidance

- **429 (rate limit)** and **5xx (server)** are retryable. Use **exponential backoff with jitter**. On a `429`, prefer waiting for the `x-ratelimit-reset-*` window rather than retrying immediately.
- **400 / 401 / 404** are **not** retryable as-is — fix the request, key, or model name first.
- Cap total retries (e.g. 3–5) and set a sensible per-request timeout.

```python
import time, random
from openai import OpenAI
from openai import RateLimitError, APIStatusError

client = OpenAI(api_key="YOUR_CEREBRAS_API_KEY", base_url="https://api.cerebras.ai/v1")

def chat_with_retry(**kwargs):
    for attempt in range(5):
        try:
            return client.chat.completions.create(**kwargs)
        except RateLimitError:
            wait = min(2 ** attempt + random.random(), 30)
            time.sleep(wait)
        except APIStatusError as e:
            if 500 <= e.status_code < 600:
                time.sleep(min(2 ** attempt + random.random(), 30))
            else:
                raise
    raise RuntimeError("exhausted retries")
```

---
title: Speed and Limits
---

# Speed and Limits

## The throughput advantage

Cerebras runs inference on the **Wafer-Scale Engine (WSE)**, keeping the whole model on a single giant chip and avoiding the memory-bandwidth bottleneck of GPU clusters. The result is industry-leading throughput — commonly **~2,000–3,000 tokens/sec** generation, often 10–20x a comparable GPU deployment. This makes Cerebras ideal for **fast agent loops**, **interactive low-latency UX**, and **high-volume batch generation**.

## Measuring it: `time_info`

Every chat/completion response includes a `time_info` block (seconds):

```json
"time_info": {
  "queue_time": 0.01,
  "prompt_time": 0.03,
  "completion_time": 0.12,
  "total_time": 0.16
}
```

Compute generation throughput:

```
tokens_per_sec = usage.completion_tokens / time_info.completion_time
```

Always report the model id and measured tok/s when speed is the point of the task. See [../recipes/fast-chat.md](../recipes/fast-chat.md) and [../prompts/throughput-check.md](../prompts/throughput-check.md).

## Rate limits

Limits are enforced per **requests/min (RPM)**, **tokens/min (TPM)**, and **tokens/day (TPD)**, and scale with tier.

| Tier | Approx. limits |
|------|----------------|
| Free | ~**5 RPM**, ~**30K TPM**, plus a daily token cap (TPD) |
| Paid / higher tiers | Substantially higher; see console |

Exact numbers vary by model and account — check <https://cloud.cerebras.ai>. Treat the free-tier numbers as a planning baseline, not a guarantee.

## Handling 429 (rate limited)

1. Stop firing concurrent requests; serialize.
2. **Exponential backoff with jitter**: wait `base * 2^attempt + random_jitter`, honoring a `Retry-After` header if present.
3. Retry a few times, then surface the error rather than hammering.
4. The MCP server already retries `429`/`5xx`/timeout up to `CEREBRAS_MAX_RETRIES`.

```python
import time, random
for attempt in range(5):
    try:
        return call_cerebras()
    except RateLimited:
        time.sleep(min(2 ** attempt + random.random(), 30))
raise
```

## Bounding cost and latency with reasoning_effort

For reasoning models, latency and cost are dominated by **reasoning tokens**. Control them:

- `reasoning_effort: "low"` (or `none`) — fastest, cheapest; use when full reasoning isn't required.
- `reasoning_effort: "high"` — only for genuinely hard problems.
- Always set `max_completion_tokens` — it caps the **total** generated tokens, reasoning included, giving a hard ceiling on time and spend.

> Verification needed: confirm current RPM/TPM/TPD per tier and model at <https://inference-docs.cerebras.ai>.

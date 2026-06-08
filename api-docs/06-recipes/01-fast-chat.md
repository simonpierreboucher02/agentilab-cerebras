---
title: "Recipe: Fast Chat & Measuring tok/s"
---

# Recipe: Fast Chat & Measuring tok/s

A minimal, fast chat call plus how to compute tokens/second from the `time_info` block.

## curl

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "Write a haiku about fast silicon."}],
    "max_completion_tokens": 64,
    "reasoning_effort": "none"
  }'
```

> Tip: setting `reasoning_effort: "none"` on a reasoning model minimizes internal reasoning tokens and gets you the fastest answer for simple prompts.

## Python (OpenAI SDK) — measure throughput

```python
from openai import OpenAI

client = OpenAI(api_key="YOUR_CEREBRAS_API_KEY", base_url="https://api.cerebras.ai/v1")

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Write a haiku about fast silicon."}],
    max_completion_tokens=64,
)

print(resp.choices[0].message.content)

# Cerebras-specific timing block (seconds). The OpenAI SDK exposes unknown
# top-level fields via model_extra.
ti = resp.model_extra["time_info"]
ctoks = resp.usage.completion_tokens
out_tps = ctoks / ti["completion_time"]
print(f"output: {out_tps:,.0f} tok/s  (completion_time={ti['completion_time']}s)")
print(f"total server time: {ti['total_time']}s")
```

## Python (first-party SDK) — `time_info` is a typed field

```python
import os
from cerebras.cloud.sdk import Cerebras

client = Cerebras(api_key=os.environ["CEREBRAS_API_KEY"])

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Write a haiku about fast silicon."}],
    max_completion_tokens=64,
)

ti = resp.time_info
print(resp.choices[0].message.content)
print(f"{resp.usage.completion_tokens / ti.completion_time:,.0f} tok/s")
```

## The math

```
output_tok_per_s = usage.completion_tokens / time_info.completion_time
```

For example, `20 tokens / 0.011 s ≈ 1,818 tok/s`. Wall-clock time you observe from your client will be higher than `total_time` because of network latency.

## Streaming for low time-to-first-token

```python
stream = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "Write a haiku about fast silicon."}],
    stream=True,
)
for chunk in stream:
    delta = chunk.choices[0].delta
    if delta.content:
        print(delta.content, end="", flush=True)
```

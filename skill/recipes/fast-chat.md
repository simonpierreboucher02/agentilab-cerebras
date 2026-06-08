---
title: Recipe — Fast Chat
---

# Recipe — Fast Chat

## Goal

Run a low-latency chat and **measure tok/s** from `time_info`.

## Steps

1. Confirm a valid model with `cerebras_models`.
2. Call `cerebras_chat` with `messages` and a `max_completion_tokens` cap.
3. Read `choices[0].message.content` as the answer.
4. Compute throughput: `usage.completion_tokens / time_info.completion_time`.
5. Cite the model and tok/s.

## Call

```json
{
  "name": "cerebras_chat",
  "arguments": {
    "model": "gpt-oss-120b",
    "messages": [
      { "role": "system", "content": "You are concise." },
      { "role": "user", "content": "Summarize the CAP theorem in two sentences." }
    ],
    "max_completion_tokens": 200,
    "temperature": 0
  }
}
```

## Response (abridged)

```json
{
  "model": "gpt-oss-120b",
  "choices": [{ "message": { "role": "assistant", "content": "..." }, "finish_reason": "stop" }],
  "usage": { "prompt_tokens": 28, "completion_tokens": 96, "total_tokens": 124 },
  "time_info": { "queue_time": 0.01, "prompt_time": 0.02, "completion_time": 0.05, "total_time": 0.08 }
}
```

## Measure tok/s

```
tok/s = completion_tokens / time_info.completion_time = 96 / 0.05 ≈ 1920 tok/s
```

## Cite

*"Generated with `gpt-oss-120b` — 96 output tokens in 0.05 s ≈ 1,920 tok/s."*

## Edge cases

- `finish_reason: "length"` → raise `max_completion_tokens`.
- `404` → re-run `cerebras_models`.
- `429` → back off (free tier ~5 RPM). See [../reference/speed-and-limits.md](../reference/speed-and-limits.md).

---
title: Prompt — Throughput Check
---

# Prompt — Throughput Check

A reusable prompt to make the agent **measure and report tokens/sec** from the `time_info` block after a Cerebras call.

## Prompt template

> After every Cerebras chat/completion call, read the response's `usage` and `time_info`:
> - `generation_tok_s = usage.completion_tokens / time_info.completion_time`
> - `end_to_end_tok_s = usage.completion_tokens / time_info.total_time`
> Report a one-line throughput summary:
> `"<model>: <completion_tokens> tokens in <completion_time>s ≈ <generation_tok_s> tok/s (end-to-end <end_to_end_tok_s> tok/s)."`
> If `completion_time` is missing or zero, report "throughput unavailable" rather than dividing by zero.

## Worked example

Given:

```json
{ "model": "gpt-oss-120b",
  "usage": { "completion_tokens": 96 },
  "time_info": { "completion_time": 0.05, "total_time": 0.08 } }
```

Expected report:

> `gpt-oss-120b: 96 tokens in 0.05s ≈ 1,920 tok/s (end-to-end 1,200 tok/s).`

## Checklist

- [ ] Used `time_info.completion_time` for generation tok/s.
- [ ] Guarded against zero/missing `completion_time`.
- [ ] Named the model.
- [ ] Reported both generation and end-to-end where available.

See [../reference/speed-and-limits.md](../reference/speed-and-limits.md).

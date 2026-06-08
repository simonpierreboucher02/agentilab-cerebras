---
title: Recipe — Reasoning Task
---

# Recipe — Reasoning Task

## Goal

Solve a multi-step problem with a reasoning model, control depth with `reasoning_effort`, and correctly separate `message.reasoning` from the final answer.

## Steps

1. Pick a reasoning model (`gpt-oss-120b` or `zai-glm-4.7`) via `cerebras_models`.
2. Set `reasoning_effort` — start `low`/`medium`; raise to `high` only if needed. (`zai-glm-4.7` uses `none`.)
3. Cap `max_completion_tokens` (it includes reasoning tokens).
4. Read the **answer** from `message.content`; the chain is in `message.reasoning`.

## Call

```json
{
  "name": "cerebras_chat",
  "arguments": {
    "model": "gpt-oss-120b",
    "messages": [
      { "role": "user", "content": "A train leaves A at 60 km/h, another leaves B (180 km away) toward A at 30 km/h, same time. When do they meet?" }
    ],
    "reasoning_effort": "medium",
    "max_completion_tokens": 600
  }
}
```

## Response (abridged)

```json
{
  "model": "gpt-oss-120b",
  "choices": [{
    "message": {
      "role": "assistant",
      "reasoning": "Combined closing speed 60+30=90 km/h over 180 km => 2 h...",
      "content": "They meet after 2 hours."
    },
    "finish_reason": "stop"
  }],
  "usage": { "completion_tokens": 142 },
  "time_info": { "completion_time": 0.06 }
}
```

## Report correctly

- **Final answer:** `message.content` → "They meet after 2 hours."
- **Reasoning (optional, label it):** `message.reasoning` → the working.
- Never paste `message.reasoning` as the answer.

## Tuning latency/cost

- Too slow / too many tokens → lower `reasoning_effort` to `low`.
- `content` empty but `reasoning` long → you ran out of `max_completion_tokens` mid-reasoning; raise the cap or lower effort.

See [../reference/models.md](../reference/models.md) and [../prompts/output-integrity-check.md](../prompts/output-integrity-check.md).

---
title: "Recipe: Reasoning"
---

# Recipe: Reasoning Models

`gpt-oss-120b` and `zai-glm-4.7` are **reasoning models**: they think internally before answering. The chain of thought is returned as `message.reasoning`, and the tokens it consumed appear in `usage.completion_tokens_details.reasoning_tokens`.

## Controlling depth with `reasoning_effort`

| Value    | Behavior                                          | When to use                          |
|----------|---------------------------------------------------|--------------------------------------|
| `none`   | Minimal / no internal reasoning (fastest).        | Simple lookups, formatting.          |
| `low`    | Light reasoning.                                  | Easy reasoning, latency-sensitive.   |
| `medium` | Balanced.                                         | General problem solving (default).   |
| `high`   | Deep, thorough reasoning (most tokens, slower).   | Hard math, multi-step logic, code.   |

## curl

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "A train travels 60 km in 45 minutes. What is its speed in km/h?"}],
    "reasoning_effort": "medium",
    "max_completion_tokens": 512
  }'
```

Response (note `reasoning` and `reasoning_tokens`):

```json
{
  "choices": [{
    "index": 0,
    "finish_reason": "stop",
    "message": {
      "role": "assistant",
      "content": "80 km/h.",
      "reasoning": "45 minutes is 0.75 hours. 60 km / 0.75 h = 80 km/h."
    }
  }],
  "usage": {
    "prompt_tokens": 30,
    "completion_tokens": 64,
    "total_tokens": 94,
    "completion_tokens_details": {"reasoning_tokens": 51}
  },
  "time_info": {"queue_time": 0.001, "prompt_time": 0.002, "completion_time": 0.03, "total_time": 0.033}
}
```

## Python — read reasoning and budget tokens

```python
from openai import OpenAI

client = OpenAI(api_key="YOUR_CEREBRAS_API_KEY", base_url="https://api.cerebras.ai/v1")

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[{"role": "user", "content": "A train travels 60 km in 45 minutes. Speed in km/h?"}],
    reasoning_effort="high",
    max_completion_tokens=1024,   # must cover reasoning + answer tokens
)

msg = resp.choices[0].message
print("ANSWER:", msg.content)
print("THOUGHT:", getattr(msg, "reasoning", None) or msg.model_extra.get("reasoning"))

usage = resp.usage
reasoning = usage.completion_tokens_details.reasoning_tokens
answer = usage.completion_tokens - reasoning
print(f"reasoning_tokens={reasoning}  answer_tokens={answer}  total_completion={usage.completion_tokens}")
```

## Budgeting `reasoning_tokens`

- `reasoning_tokens` are **counted inside `completion_tokens`** and therefore consume your `max_completion_tokens` budget.
- If `max_completion_tokens` is too small, the model can exhaust the budget on reasoning and return a truncated or empty answer with `finish_reason: "length"`. Set the budget generously for `reasoning_effort: "high"`.
- To make a reasoning model behave like a fast, direct model, use `reasoning_effort: "none"` (see [Fast Chat](01-fast-chat.md)).
- Reasoning tokens also count toward your TPM/TPD rate limits — see [Performance & Errors](../03-performance-and-errors.md).

## Tips

- Don't feed `message.reasoning` back into subsequent turns unless intentionally needed; pass back `message.content` (and any `tool_calls`).
- `reasoning` is non-deterministic; set `seed` for more repeatable behavior, but exact reproduction is not guaranteed.

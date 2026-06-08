---
title: Models
---

# Models

**Model availability varies by account and tier.** Do not hardcode ids. Always discover what your key can use:

```json
{ "name": "cerebras_models", "arguments": {} }
```

This calls `GET /models` and returns `{ "data": [ { "id": "...", "owned_by": "...", "object": "model" }, ... ] }`. Use the returned `id` values verbatim. A model that exists on one account may return `404 model_not_found` on another.

## Two families

### Reasoning models

These think before answering. They return the chain in `message.reasoning` and the answer in `message.content`, and accept `reasoning_effort`.

| Model | `reasoning_effort` values | Notes |
|-------|---------------------------|-------|
| `gpt-oss-120b` | `low` / `medium` / `high` | High-quality reasoning; effort trades latency/cost for depth |
| `zai-glm-4.7` | `none` | Reasoning model; use `none` to suppress effort tuning |

Higher effort = more reasoning tokens = more latency and cost. Start `low` and raise only if quality is insufficient.

### Chat / instruct models

Standard instruct models (e.g. Llama and Qwen families) **when your account exposes them**. These return only `message.content` and generally ignore `reasoning_effort`. Confirm exact ids with `cerebras_models`.

## Choosing

| Need | Pick |
|------|------|
| Fast simple chat / classification / extraction | a chat/instruct model (lowest latency) |
| Multi-step reasoning, math, code planning | `gpt-oss-120b` with `reasoning_effort` |
| Reasoning where you don't want to tune effort | `zai-glm-4.7` (`reasoning_effort: "none"`) |
| Maximum speed on a reasoning model | reasoning model + `reasoning_effort: "low"` |

See the decision tree in [../prompts/model-selection.md](../prompts/model-selection.md).

## Context windows

Context length depends on the specific model and is reported by Cerebras docs, not always by `/models`. Bound your output with `max_completion_tokens` regardless. Confirm a model's context window at <https://inference-docs.cerebras.ai> before sending very long inputs.

## reasoning_effort summary

- `none` — no/suppressed reasoning (valid for `zai-glm-4.7`).
- `low` — minimal reasoning, fastest, cheapest.
- `medium` — balanced.
- `high` — deepest reasoning, slowest, most tokens.
- Only meaningful for reasoning models; chat models ignore it.

> Verification needed: confirm the current model list and context windows with `cerebras_models` and <https://inference-docs.cerebras.ai>.

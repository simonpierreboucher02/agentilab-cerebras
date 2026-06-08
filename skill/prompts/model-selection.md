---
title: Prompt — Model Selection
---

# Prompt — Model Selection

A reusable decision tree to pick a Cerebras model by task and latency budget. **Always run `cerebras_models` first** — ids below exist only if your key exposes them.

## Decision tree

```
START
 |
 |-- Does the task need multi-step reasoning / math / planning?
 |     |
 |     |-- YES --> Reasoning model
 |     |            |-- Want to tune depth?   --> gpt-oss-120b, reasoning_effort: low|medium|high
 |     |            |-- Don't want to tune?   --> zai-glm-4.7, reasoning_effort: none
 |     |            (need MAX speed?          --> reasoning model + reasoning_effort: low)
 |     |
 |     |-- NO --> Chat/instruct model (Llama/Qwen family, if available)
 |                 lowest latency; no reasoning_effort
 |
 |-- Is latency the hard constraint?
 |     |-- YES --> smallest capable model + low/none reasoning_effort + tight max_completion_tokens
 |
 |-- Is the requested model in cerebras_models output?
       |-- NO --> pick the closest available id; do NOT guess
```

## Prompt template

> You are selecting a Cerebras model.
> 1. Call `cerebras_models` and list available ids.
> 2. Classify the task: {simple-chat | extraction | reasoning | tool-use}.
> 3. If reasoning is required, choose `gpt-oss-120b` (set `reasoning_effort` by difficulty) or `zai-glm-4.7` (`none`); otherwise choose the fastest available chat/instruct model.
> 4. Set `max_completion_tokens` to the smallest value that fits the expected answer (plus reasoning tokens if a reasoning model).
> 5. State the chosen id, why, the `reasoning_effort`, and the token cap before calling.

## Output expected from the agent

- Chosen model id (confirmed present in `cerebras_models`).
- One-line justification (task class + latency budget).
- `reasoning_effort` value (or "n/a — chat model").
- `max_completion_tokens` value.

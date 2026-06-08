---
title: Prompt — Output Integrity Check
---

# Prompt — Output Integrity Check

A reusable prompt ensuring the agent (a) reports **which model** produced the output and (b) clearly distinguishes `message.reasoning` from the **final answer** (`message.content`).

## Why

Reasoning models (`gpt-oss-120b`, `zai-glm-4.7`) return chain-of-thought in `choices[0].message.reasoning` and the answer in `choices[0].message.content`. Pasting reasoning as the answer is a correctness bug; omitting the model id makes results unattributable.

## Prompt template

> When returning a Cerebras result:
> 1. The **final answer** is `choices[0].message.content`. Present only this as the answer.
> 2. If `choices[0].message.reasoning` is present, treat it as a trace. Only show it when explicitly asked, and label it "Reasoning (model trace)".
> 3. Always attribute: state the `model` id from the response.
> 4. If `content` is empty/truncated while `reasoning` is long, report that the token cap was hit during reasoning — raise `max_completion_tokens` or lower `reasoning_effort` and retry; do NOT pass the reasoning off as the answer.

## Expected agent output shape

> **Answer** (from `message.content`): …
> **Model**: `gpt-oss-120b`
> *(Reasoning trace available on request.)*

## Checklist

- [ ] Final answer taken from `message.content` only.
- [ ] `message.reasoning` labeled as a trace, not the answer.
- [ ] Model id reported.
- [ ] Empty-content-while-reasoning case handled (retry, don't substitute reasoning).

See [../reference/common-errors.md](../reference/common-errors.md) and [../recipes/reasoning-task.md](../recipes/reasoning-task.md).

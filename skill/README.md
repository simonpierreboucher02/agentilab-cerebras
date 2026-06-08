---
title: Cerebras Skill — Index
---

# Cerebras Skill — Index

Teaches an AI agent to run **ultra-fast LLM inference** on **Cerebras** (Wafer-Scale Engine, ~2,000–3,000 tok/s) via the OpenAI-compatible REST API (`https://api.cerebras.ai/v1`, Bearer auth) or the companion **4-tool MCP server**.

## Start here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | Main entry — when to use, golden workflow, capabilities, gotchas |

## Reference

| File | Purpose |
|------|---------|
| [reference/tools-and-endpoints.md](reference/tools-and-endpoints.md) | The 4 MCP tools mapped to REST endpoints |
| [reference/models.md](reference/models.md) | Discovery, reasoning vs chat models, context, `reasoning_effort` |
| [reference/parameters.md](reference/parameters.md) | Chat/completions params, Bearer auth, OpenAI-SDK drop-in |
| [reference/speed-and-limits.md](reference/speed-and-limits.md) | `time_info`, tok/s, rate limits, 429 backoff |
| [reference/best-practices.md](reference/best-practices.md) | Do/don't checklist |
| [reference/common-errors.md](reference/common-errors.md) | 401 / 404 / 400 / 429 + reasoning surprise |

## Recipes

| File | Purpose |
|------|---------|
| [recipes/fast-chat.md](recipes/fast-chat.md) | Chat + measuring tok/s |
| [recipes/tool-calling.md](recipes/tool-calling.md) | Function/tool calling |
| [recipes/structured-output.md](recipes/structured-output.md) | `response_format` json_schema |
| [recipes/reasoning-task.md](recipes/reasoning-task.md) | `reasoning_effort` + `message.reasoning` |

## Prompts & tests

| File | Purpose |
|------|---------|
| [prompts/model-selection.md](prompts/model-selection.md) | Decision tree to pick a model |
| [prompts/throughput-check.md](prompts/throughput-check.md) | Report tok/s from `time_info` |
| [prompts/output-integrity-check.md](prompts/output-integrity-check.md) | Report model + separate reasoning from answer |
| [tests/expected-behaviors.md](tests/expected-behaviors.md) | Expected behaviors |
| [tests/failure-cases.md](tests/failure-cases.md) | Failure modes + how the skill avoids them |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Scoring rubric |

## Quick start

1. Ensure `CEREBRAS_API_KEY` is set (never hardcode — use `YOUR_CEREBRAS_API_KEY` in docs).
2. Call `cerebras_models` to see what your key can access.
3. Call `cerebras_chat` with `model` + `messages` and a `max_completion_tokens` cap.
4. Read `time_info` for throughput; respect ~5 RPM / 30K TPM on free tier.

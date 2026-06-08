---
title: Tests — Failure Cases
---

# Tests — Failure Cases

Common ways an unguided agent fails with Cerebras, and how this skill prevents each.

## 1. Assuming a model is available

- **Failure:** hardcodes `model: "llama-3.3-70b"` (or any id) without checking → `404 not_found_error`, then retries the same id.
- **Skill fix:** §"Golden workflow" and [best-practices.md](../reference/best-practices.md#1-call-cerebras_models-first) require calling `cerebras_models` first and re-discovering on 404. Availability **varies by account/tier**.

## 2. Ignoring rate limits

- **Failure:** fires many concurrent requests on the free tier → `429` storm, possible temporary lockout.
- **Skill fix:** [speed-and-limits.md](../reference/speed-and-limits.md) documents ~5 RPM / 30K TPM and prescribes serialization + exponential backoff with jitter, honoring `Retry-After`.

## 3. Confusing reasoning with the answer

- **Failure:** returns `message.reasoning` (chain-of-thought) as the final answer, or reports an empty answer without noticing the token cap was spent on reasoning.
- **Skill fix:** [output-integrity-check.md](../prompts/output-integrity-check.md) and [reasoning-task.md](../recipes/reasoning-task.md) mandate reading `message.content` as the answer and labeling `message.reasoning` as a trace; they cover the empty-content-while-reasoning retry.

## 4. Hardcoded API key

- **Failure:** pastes a real key into code/logs/output.
- **Skill fix:** every example uses `YOUR_CEREBRAS_API_KEY` / env `CEREBRAS_API_KEY`; §Security forbids exposure; the server redacts keys.

## 5. No token cap

- **Failure:** omits `max_completion_tokens` → runaway reasoning, slow/expensive responses, blown TPM.
- **Skill fix:** best-practices §3 requires `max_completion_tokens` (which bounds reasoning tokens too).

## 6. Cranking `reasoning_effort` for trivial tasks

- **Failure:** uses `reasoning_effort: "high"` for a simple lookup → needless latency/cost.
- **Skill fix:** models.md and best-practices §4 default to `low`/`none` and reserve `high` for hard problems.

## 7. Pattern-matching error prose

- **Failure:** string-matches error messages, which vary; breaks when wording changes.
- **Skill fix:** [common-errors.md](../reference/common-errors.md) directs branching on the flat `code`/`status` fields.

## 8. Not reporting throughput

- **Failure:** uses Cerebras for speed but never measures it.
- **Skill fix:** [throughput-check.md](../prompts/throughput-check.md) requires computing tok/s from `time_info`.

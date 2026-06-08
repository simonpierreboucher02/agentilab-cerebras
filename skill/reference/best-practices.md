---
title: Best Practices
---

# Best Practices

## 1. Call `cerebras_models` first

Model availability **varies by account/tier**. Discover ids with `cerebras_models` before assuming any model exists. This avoids `404 model_not_found` and wasted retries.

## 2. Pick the right model

- Simple/fast tasks → a chat/instruct model (lowest latency).
- Multi-step reasoning → `gpt-oss-120b` (tune `reasoning_effort`) or `zai-glm-4.7` (`none`).
- See [models.md](models.md) and [../prompts/model-selection.md](../prompts/model-selection.md).

## 3. Bound `max_completion_tokens`

Always cap output. `max_completion_tokens` includes reasoning tokens, so it puts a hard ceiling on latency and cost. Prefer it over the legacy `max_tokens`.

## 4. Use `reasoning_effort=low` for speed

When you don't need deep reasoning, set `reasoning_effort: "low"` (or `none` for `zai-glm-4.7`). Reserve `high` for genuinely hard problems — it multiplies tokens and latency.

## 5. Be deterministic with `seed`

For reproducible/cacheable output, set `seed` and `temperature: 0`. Cache results and never re-ask identical prompts.

## 6. Read `time_info`

Compute and report `completion_tokens / time_info.completion_time` (tok/s). Speed is Cerebras's reason to exist — surface it.

## 7. Handle FLAT errors by `code`

MCP tool errors are flat: `{ error, code, status, details }` where `code` is one of `auth_error`, `validation_error`, `not_found_error`, `rate_limit_error`, `timeout_error`, `server_error`. (The raw HTTP body upstream is OpenAI-style `{"error":{message,type,code}}`.) Branch on `code`/`status`, not on message text. See [common-errors.md](common-errors.md).

## 8. Never hardcode keys

Use env `CEREBRAS_API_KEY` and the placeholder `YOUR_CEREBRAS_API_KEY` in any example or doc. The server redacts the key from logs/errors; do the same in your output.

## 9. Respect rate limits

Free tier is ~5 RPM / 30K TPM. Serialize requests, back off on `429` with jitter, and honor `Retry-After`. See [speed-and-limits.md](speed-and-limits.md).

## 10. Separate reasoning from the answer

For reasoning models, the answer is `message.content`; the chain is `message.reasoning`. Never present reasoning as the final answer. See [../prompts/output-integrity-check.md](../prompts/output-integrity-check.md).

## Quick checklist

- [ ] `cerebras_models` consulted / id confirmed
- [ ] `max_completion_tokens` set
- [ ] `reasoning_effort` chosen deliberately
- [ ] `seed` + `temperature: 0` when determinism wanted
- [ ] `time_info` read and tok/s reported
- [ ] errors branched on `code`
- [ ] key not hardcoded
- [ ] `429` handled with backoff
- [ ] `message.reasoning` kept separate from the answer

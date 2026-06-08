---
title: Common Errors
---

# Common Errors

The upstream HTTP body is OpenAI-style — `{"error": {"message": "...", "type": "...", "code": "...", "param": "..."}}` — with a real HTTP status. The MCP layer **flattens** this into `{ error, code, status, details }`, where `code` ∈ `auth_error | validation_error | not_found_error | rate_limit_error | timeout_error | server_error | network_error | unknown_error`. **Branch on `code`/`status`, never on prose.**

## 401 / 403 — auth (`auth_error`)

```json
{ "error": "Wrong API key provided", "code": "auth_error", "status": 401 }
```

**Fix:** the key is missing, wrong, or lacks access. Set `CEREBRAS_API_KEY` correctly (get one at <https://cloud.cerebras.ai>). Do **not** retry blindly.

## 404 — model not found (`not_found_error`)

```json
{ "error": "The model `llama-x` does not exist or you do not have access", "code": "not_found_error", "status": 404 }
```

**Fix:** availability varies by account. **Call `cerebras_models`** and use an id from the returned list. This is the single most common Cerebras mistake — don't assume a model exists.

## 400 / 422 — invalid params (`validation_error`)

```json
{ "error": "Invalid value for 'reasoning_effort'", "code": "validation_error", "status": 400 }
```

**Fix:** correct the offending parameter — valid `reasoning_effort` only on reasoning models; `messages` non-empty; `temperature` in range; `max_completion_tokens` ≥ 1. Fix and re-send; do not blind-retry.

## 429 — rate limited (`rate_limit_error`)

```json
{ "error": "Rate limit exceeded", "code": "rate_limit_error", "status": 429 }
```

**Fix:** free tier is ~**5 RPM / 30K TPM**. Serialize requests, **exponential backoff with jitter**, honor `Retry-After`. The MCP server auto-retries up to `CEREBRAS_MAX_RETRIES`. See [speed-and-limits.md](speed-and-limits.md).

## 5xx / timeout / network (`server_error` / `timeout_error` / `network_error`)

**Fix:** transient. Retry with backoff; raise `CEREBRAS_TIMEOUT_MS` for big reasoning calls. If it persists, surface the error.

## "Where's the answer?" — reasoning in `message.reasoning`

Not an HTTP error, but the most common *behavioral* surprise. Reasoning models put their chain-of-thought in `choices[0].message.reasoning` and the **actual answer** in `choices[0].message.content`.

**Fix:** read `message.content` as the answer; treat `message.reasoning` as supporting trace only. If `content` looks empty/truncated, you likely hit `max_completion_tokens` while reasoning — raise it or lower `reasoning_effort`. See [../prompts/output-integrity-check.md](../prompts/output-integrity-check.md).

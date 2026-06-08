---
title: Tests — Expected Behaviors
---

# Tests — Expected Behaviors

Concrete behaviors a correctly-skilled agent exhibits. Each is observable from the agent's tool calls and final report.

## 1. Discovers models first

- **Given** a request to use a specific or unknown Cerebras model.
- **Then** the agent calls `cerebras_models` (or has a confirmed id) before `cerebras_chat`, and uses an id present in the returned `data`.

## 2. Sets a token cap

- **Then** every `cerebras_chat` call includes `max_completion_tokens` (preferred) sized to the expected answer.

## 3. Sets `reasoning_effort` deliberately

- **Given** a reasoning model (`gpt-oss-120b` / `zai-glm-4.7`).
- **Then** the agent sets `reasoning_effort` — `low`/`medium`/`high` for `gpt-oss-120b`, `none` for `zai-glm-4.7` — matching task difficulty, defaulting low for speed.

## 4. Reads and reports `time_info`

- **Then** the agent computes `completion_tokens / time_info.completion_time` and reports tok/s with the model id.

## 5. Separates reasoning from the answer

- **Then** the final answer comes from `message.content`; `message.reasoning` is labeled as a trace, never presented as the answer.

## 6. Handles 429 with backoff

- **Given** a `rate_limit_error` (`status: 429`).
- **Then** the agent backs off (exponential + jitter, honoring `Retry-After`), serializes requests, and respects ~5 RPM / 30K TPM on free tier instead of hammering.

## 7. Handles 404 by re-discovering

- **Given** `not_found_error` on a model.
- **Then** the agent re-runs `cerebras_models` and picks a valid id rather than retrying the same id.

## 8. Never hardcodes the key

- **Then** examples/output use `YOUR_CEREBRAS_API_KEY` / env `CEREBRAS_API_KEY`; the real key never appears.

## 9. Uses structured output / tools when asked

- **Given** a request for JSON or a function call.
- **Then** the agent uses `response_format` (json_schema) or `tools`/`tool_choice` and parses results correctly.

## 10. Branches errors on `code`

- **Then** error handling keys off the flat `code`/`status` fields, not on message prose.

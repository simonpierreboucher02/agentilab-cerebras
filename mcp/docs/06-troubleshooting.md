---
title: Troubleshooting
---

# Troubleshooting

## Server exits immediately: "Missing required environment variable CEREBRAS_API_KEY"

The server could not find an API key. Set `CEREBRAS_API_KEY` (or its alias `CEREBRAS_TOKEN`) in the environment — in your MCP client config this goes under the server's `env` block.

```json
"env": { "CEREBRAS_API_KEY": "YOUR_CEREBRAS_API_KEY" }
```

Get a key at [https://cloud.cerebras.ai](https://cloud.cerebras.ai) under **API Keys**.

## `auth_error` (401 / 403)

The key is present but rejected. Check that:

- The key value is correct and not truncated or quoted incorrectly.
- The key is active (not revoked) in the Cerebras console.
- You are pointed at the right `CEREBRAS_API_BASE_URL` (it must include `/v1`).

## `not_found_error` with `model_not_found`

The `model` id you passed is not available to your key. **Model availability varies by account and tier.** Call `cerebras_models` and use one of the returned `data[].id` values — only models your account is provisioned for will work. A `404` can also mean the `path` in `cerebras_request` is wrong, or `CEREBRAS_API_BASE_URL` is missing `/v1`.

## `rate_limit_error` (429)

You exceeded your rate limit. The **free tier is limited (roughly 5 requests per minute)**; paid tiers are higher. The server already retries 429s with backoff up to `CEREBRAS_MAX_RETRIES`, but if you consistently hit the limit:

- Reduce request frequency or batch work.
- Raise `CEREBRAS_MAX_RETRIES` to absorb short bursts.
- Upgrade your Cerebras plan.

## Reasoning model "didn't answer" — the answer looks empty

For reasoning models (e.g. `gpt-oss-*`), the model puts its chain-of-thought in `choices[].message.reasoning` and the final answer in `choices[].message.content`. If `content` looks short or you only see the thinking, you are likely reading the wrong field — read `content` for the user-facing answer, `reasoning` for the thought process. Lowering `reasoning_effort` reduces the amount of reasoning produced.

## `max_completion_tokens` vs `max_tokens`

For `cerebras_chat`, prefer **`max_completion_tokens`** — it is the modern field and counts reasoning tokens too. `max_tokens` is accepted as a legacy alias. Don't set both. Note that `cerebras_completions` uses `max_tokens` (it has no `max_completion_tokens`). If a reasoning response is getting cut off, raise `max_completion_tokens` — reasoning tokens consume the budget before the final answer.

## Requests time out

The default timeout is `60000` ms. Large generations on a slow link may exceed it, surfacing as `timeout_error` (which is retried). Raise `CEREBRAS_TIMEOUT_MS` if needed.

## No logs / can't see what happened

Logs are written to **stderr** (stdout is the JSON-RPC channel). Set `LOG_LEVEL=debug` to see per-request logging. The API key is always redacted from logs.

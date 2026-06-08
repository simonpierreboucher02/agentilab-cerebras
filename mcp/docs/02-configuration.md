---
title: Configuration
---

# Configuration

All configuration is supplied through **environment variables**. The only required variable is your API key; everything else has sensible defaults.

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `CEREBRAS_API_KEY` | **Yes** | — | Your Cerebras API key. Sent as `Authorization: Bearer <key>`. |
| `CEREBRAS_TOKEN` | — | — | Alias for `CEREBRAS_API_KEY`. Used only if `CEREBRAS_API_KEY` is unset/empty. |
| `CEREBRAS_API_BASE_URL` | No | `https://api.cerebras.ai/v1` | API base URL. **Must include `/v1`.** Trailing slashes are stripped. |
| `CEREBRAS_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds. Must be a non-negative integer. |
| `CEREBRAS_MAX_RETRIES` | No | `3` | Max automatic retries for transient failures (rate limit / 5xx / timeout / network). Must be a non-negative integer. |
| `LOG_LEVEL` | No | `info` | Logging verbosity: `debug`, `info`, `warn`, or `error`. Logs go to **stderr** only. |

Notes:

- The key is read from `CEREBRAS_API_KEY` first, then `CEREBRAS_TOKEN`. If neither is set, the server exits at startup with:
  `Missing required environment variable CEREBRAS_API_KEY (or CEREBRAS_TOKEN).`
- `CEREBRAS_API_BASE_URL` must include the `/v1` path segment because tool endpoints are appended directly (e.g. `<base>/chat/completions`). Setting it to `https://api.cerebras.ai` without `/v1` will produce 404s.
- `CEREBRAS_TIMEOUT_MS` and `CEREBRAS_MAX_RETRIES` reject non-integer or negative values with a startup error.
- The API key is registered as a secret and **redacted** from all logs and error output.

## Example `.env`

```bash
# Your Cerebras API key from https://cloud.cerebras.ai (API Keys).
# CEREBRAS_TOKEN is accepted as an alias.
CEREBRAS_API_KEY=your-cerebras-api-key-here
# Optional: override the base URL (must include /v1).
CEREBRAS_API_BASE_URL=https://api.cerebras.ai/v1
CEREBRAS_TIMEOUT_MS=60000
CEREBRAS_MAX_RETRIES=3
LOG_LEVEL=info
```

In an MCP client config, set these under the server's `env` block rather than a `.env` file. See [examples/claude-desktop-config.json](../examples/claude-desktop-config.json).

## Where to get an API key

Sign in at **[https://cloud.cerebras.ai](https://cloud.cerebras.ai)** and create a key under **API Keys**. The set of models a key can call depends on your account and tier — always call `cerebras_models` to see what is actually available to you (see [Tools Reference](03-tools-reference.md)).

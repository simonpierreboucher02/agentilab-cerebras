---
title: Error Handling
---

# Error Handling

Every tool wraps its work in a try/catch. On success it returns text content; on failure it returns an **MCP tool error** — never a thrown exception that breaks the JSON-RPC stream.

## Cerebras error bodies

Cerebras returns error responses with the real HTTP status code and a flat JSON body of the form:

```json
{ "message": "...", "type": "...", "param": "...", "code": "..." }
```

The server's error extractor is tolerant: it reads the message from a flat `message` field, from a nested `error.message`, or from a `detail` field, and falls back to `Cerebras error (HTTP <status>).` if none is present. The full body is preserved (redacted) in the error `details`.

## Typed error codes

Non-2xx HTTP statuses are mapped to typed errors with a stable `code`:

| HTTP status | Code | Meaning |
|-------------|------|---------|
| 401, 403 | `auth_error` | Invalid/missing API key or insufficient permissions. |
| 404 | `not_found_error` | Endpoint or model not found (e.g. `model_not_found`). |
| 400, 422 | `validation_error` | Malformed request / bad parameters. |
| 429 | `rate_limit_error` | Rate limit exceeded. |
| >= 500 | `server_error` | Cerebras server-side error. |
| (transport) | `timeout_error` | Request exceeded `CEREBRAS_TIMEOUT_MS`. |
| (transport) | `network_error` | DNS/connection/socket failure reaching Cerebras. |
| other | `unknown_error` | Anything not matched above. |

Local Zod input validation (before any HTTP call) also surfaces as a validation error.

## Automatic retries

Transient failures are retried automatically with backoff, up to `CEREBRAS_MAX_RETRIES` (default 3). Retryable codes are:

- `rate_limit_error` (429)
- `server_error` (5xx)
- `timeout_error`
- `network_error`

Auth, not-found, and validation errors are **not** retried — fix the request instead.

## Tool error shape

A failed tool call returns:

```json
{
  "isError": true,
  "content": [
    {
      "type": "text",
      "text": "{\n  \"error\": \"<message>\",\n  \"code\": \"<error_code>\",\n  \"status\": 404,\n  \"details\": { ... }\n}"
    }
  ]
}
```

The `text` is a pretty-printed JSON object with:

- `error` — human-readable message.
- `code` — one of the typed codes above.
- `status` — HTTP status (when applicable).
- `details` — the (redacted) upstream error body.

The API key is always **redacted** from messages, `details`, and logs, so error output is safe to surface to users or other agents.

## Example: model not found

```json
{
  "error": "The model `gpt-9000` does not exist or you do not have access to it.",
  "code": "not_found_error",
  "status": 404,
  "details": { "message": "...", "type": "not_found_error", "code": "model_not_found" }
}
```

Resolution: call `cerebras_models` and use an id your key can access. See [Troubleshooting](06-troubleshooting.md).

---
title: Recipe — Structured Output
---

# Recipe — Structured Output

## Goal

Force the model to return JSON that conforms to a schema, using `response_format`.

## Steps

1. Define a JSON Schema for the output.
2. Pass it via `response_format: {type:"json_schema", json_schema:{...}}`.
3. Parse `message.content` as JSON.

## Call

```json
{
  "name": "cerebras_chat",
  "arguments": {
    "model": "gpt-oss-120b",
    "messages": [
      { "role": "system", "content": "Extract structured data." },
      { "role": "user", "content": "Acme Corp raised a $12M Series A led by Foo Ventures in 2024." }
    ],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "funding_event",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {
            "company": { "type": "string" },
            "round": { "type": "string" },
            "amount_usd": { "type": "number" },
            "lead_investor": { "type": "string" },
            "year": { "type": "integer" }
          },
          "required": ["company", "round", "amount_usd", "lead_investor", "year"],
          "additionalProperties": false
        }
      }
    },
    "max_completion_tokens": 200,
    "temperature": 0
  }
}
```

## Response

`message.content` is a JSON string:

```json
{ "company": "Acme Corp", "round": "Series A", "amount_usd": 12000000, "lead_investor": "Foo Ventures", "year": 2024 }
```

## Notes

- `{"type":"json_object"}` requests valid JSON without a fixed schema; `json_schema` enforces structure (use `strict: true` and `additionalProperties: false`).
- Always `JSON.parse` the content and validate before use.
- Set `temperature: 0` (and optionally `seed`) for stable extraction.
- For reasoning models the structured JSON is still in `message.content`; `message.reasoning` holds the trace.

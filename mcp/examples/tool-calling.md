---
title: "Example: Tool Calling"
---

# Example: Tool Calling

A worked function-calling (tool-use) flow with `cerebras_chat`. Cerebras is OpenAI-compatible, so `tools` and `tool_choice` use the OpenAI function schema. The pattern is a loop: model requests a tool, you execute it, you feed the result back, the model answers.

## Step 1 — First chat call with tool definitions

Provide a `get_weather` function the model may call.

**Call `cerebras_chat`:**

```json
{
  "model": "gpt-oss-120b",
  "messages": [
    { "role": "user", "content": "What's the weather in Montreal right now?" }
  ],
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": {
            "city": { "type": "string", "description": "City name" },
            "unit": { "type": "string", "enum": ["celsius", "fahrenheit"] }
          },
          "required": ["city"]
        }
      }
    }
  ],
  "tool_choice": "auto"
}
```

**Result (abridged) — the model requests the tool:**

```json
{
  "choices": [
    {
      "index": 0,
      "finish_reason": "tool_calls",
      "message": {
        "role": "assistant",
        "content": null,
        "tool_calls": [
          {
            "id": "call_abc123",
            "type": "function",
            "function": { "name": "get_weather", "arguments": "{\"city\":\"Montreal\",\"unit\":\"celsius\"}" }
          }
        ]
      }
    }
  ]
}
```

## Step 2 — Execute the tool (your code)

The MCP server does not run your function — your agent does. Parse `arguments`, run `get_weather("Montreal")`, and get a result, e.g. `{"temp_c": 19, "condition": "partly cloudy"}`.

## Step 3 — Second chat call with the tool result

Append the assistant's `tool_calls` message and a `tool` message keyed by `tool_call_id`, then call again.

**Call `cerebras_chat`:**

```json
{
  "model": "gpt-oss-120b",
  "messages": [
    { "role": "user", "content": "What's the weather in Montreal right now?" },
    {
      "role": "assistant",
      "content": null,
      "tool_calls": [
        {
          "id": "call_abc123",
          "type": "function",
          "function": { "name": "get_weather", "arguments": "{\"city\":\"Montreal\",\"unit\":\"celsius\"}" }
        }
      ]
    },
    {
      "role": "tool",
      "tool_call_id": "call_abc123",
      "content": "{\"temp_c\": 19, \"condition\": \"partly cloudy\"}"
    }
  ],
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": {
            "city": { "type": "string" },
            "unit": { "type": "string", "enum": ["celsius", "fahrenheit"] }
          },
          "required": ["city"]
        }
      }
    }
  ]
}
```

**Result (abridged) — the model answers:**

```json
{
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "It's currently 19 C and partly cloudy in Montreal."
      }
    }
  ],
  "usage": { "prompt_tokens": 88, "completion_tokens": 14, "total_tokens": 102 }
}
```

## Notes

- Keep the **full message history** (including the assistant `tool_calls` turn and each `tool` result) in `messages` on every follow-up call — `cerebras_chat` is stateless.
- Match each `tool` message's `tool_call_id` to the `id` from the model's `tool_calls`.
- Force a specific tool with `"tool_choice": {"type": "function", "function": {"name": "get_weather"}}`, disable tools with `"none"`, or require any tool with `"required"`.
- Combine with `"response_format": {"type": "json_schema", ...}` when you want the final answer to conform to a schema.

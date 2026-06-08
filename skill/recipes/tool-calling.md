---
title: Recipe — Tool Calling
---

# Recipe — Tool Calling

## Goal

Let the model call a function and feed the result back for a final answer.

## Steps

1. Define `tools` (OpenAI function format) and pass them to `cerebras_chat`.
2. If the model returns `tool_calls`, execute the function locally.
3. Append the assistant `tool_calls` message and a `tool` result message, then call again.
4. Read the final `message.content`.

## Step 1 — call with tools

```json
{
  "name": "cerebras_chat",
  "arguments": {
    "model": "gpt-oss-120b",
    "messages": [{ "role": "user", "content": "What's the weather in Paris?" }],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "parameters": {
          "type": "object",
          "properties": { "city": { "type": "string" } },
          "required": ["city"]
        }
      }
    }],
    "tool_choice": "auto",
    "max_completion_tokens": 256
  }
}
```

## Step 2 — model requests the tool

```json
{
  "choices": [{
    "message": {
      "role": "assistant",
      "tool_calls": [{
        "id": "call_1",
        "type": "function",
        "function": { "name": "get_weather", "arguments": "{\"city\":\"Paris\"}" }
      }]
    },
    "finish_reason": "tool_calls"
  }]
}
```

## Step 3 — return the result

```json
{
  "name": "cerebras_chat",
  "arguments": {
    "model": "gpt-oss-120b",
    "messages": [
      { "role": "user", "content": "What's the weather in Paris?" },
      { "role": "assistant", "tool_calls": [{ "id": "call_1", "type": "function", "function": { "name": "get_weather", "arguments": "{\"city\":\"Paris\"}" } }] },
      { "role": "tool", "tool_call_id": "call_1", "content": "{\"temp_c\":21,\"sky\":\"clear\"}" }
    ],
    "max_completion_tokens": 200
  }
}
```

The final response carries the natural-language answer in `message.content`.

## Notes

- Parse `function.arguments` as a JSON string before executing.
- `tool_choice` can force a specific function: `{"type":"function","function":{"name":"get_weather"}}`.
- Confirm the chosen model supports tool calling via `cerebras_models` / docs; reasoning models also emit `message.reasoning` alongside `tool_calls`.

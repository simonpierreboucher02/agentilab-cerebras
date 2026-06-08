---
title: "Recipe: Tool Calling"
---

# Recipe: Tool Calling (Function Calling)

A complete request → tool_call → tool result → final answer loop.

## 1. Define tools and send the first request

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [{"role": "user", "content": "What is the weather in Paris right now?"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
          "type": "object",
          "properties": {"city": {"type": "string", "description": "City name"}},
          "required": ["city"]
        }
      }
    }],
    "tool_choice": "auto"
  }'
```

The model responds with `finish_reason: "tool_calls"`:

```json
{
  "choices": [{
    "index": 0,
    "finish_reason": "tool_calls",
    "message": {
      "role": "assistant",
      "content": null,
      "tool_calls": [{
        "id": "call_abc123",
        "type": "function",
        "function": {"name": "get_weather", "arguments": "{\"city\": \"Paris\"}"}
      }]
    }
  }]
}
```

## 2. Run the tool, append the result, call again

You append (a) the assistant message that requested the call and (b) a `tool` message keyed by `tool_call_id`.

## Full loop in Python (OpenAI SDK)

```python
import json
from openai import OpenAI

client = OpenAI(api_key="YOUR_CEREBRAS_API_KEY", base_url="https://api.cerebras.ai/v1")

tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}]

def get_weather(city):
    # Replace with a real API call.
    return {"city": city, "temp_c": 18, "sky": "clear"}

messages = [{"role": "user", "content": "What is the weather in Paris right now?"}]

# First call
resp = client.chat.completions.create(
    model="gpt-oss-120b", messages=messages, tools=tools, tool_choice="auto"
)
msg = resp.choices[0].message

if msg.tool_calls:
    # Record the assistant turn that requested the tools.
    messages.append(msg.model_dump())

    # Execute each requested tool call.
    for tc in msg.tool_calls:
        args = json.loads(tc.function.arguments)
        result = get_weather(**args)
        messages.append({
            "role": "tool",
            "tool_call_id": tc.id,
            "content": json.dumps(result),
        })

    # Second call: model now has the tool results and writes the final answer.
    final = client.chat.completions.create(
        model="gpt-oss-120b", messages=messages, tools=tools
    )
    print(final.choices[0].message.content)
else:
    print(msg.content)
```

## Notes

- **`tool_choice`**: `auto` (model decides), `none` (never call), `required` (must call some tool), or `{"type":"function","function":{"name":"get_weather"}}` to force a specific one.
- **`parallel_tool_calls`** (default `true`): the model may emit multiple `tool_calls` in a single turn — execute them all and append one `tool` message per `tool_call_id`.
- Always append the assistant's tool-call message **before** the `tool` result messages, and match each result to its `tool_call_id`.
- Reasoning models may also populate `message.reasoning` alongside `tool_calls`.

---
title: "Example: Fast Chat"
---

# Example: Fast Chat

A minimal, end-to-end chat flow using the Cerebras MCP server. The goal is a fast, complete answer — no streaming, no tools.

## Step 1 — Discover an available model

Because model availability varies by account and tier, list what your key can use first.

**Call `cerebras_models`:**

```json
{}
```

**Result (abridged):**

```json
{
  "object": "list",
  "data": [
    { "id": "gpt-oss-120b", "object": "model", "owned_by": "Cerebras" },
    { "id": "llama-3.3-70b", "object": "model", "owned_by": "Meta" }
  ]
}
```

Pick an id from `data[].id` — here, `gpt-oss-120b`.

## Step 2 — Send a chat request

**Call `cerebras_chat`:**

```json
{
  "model": "gpt-oss-120b",
  "messages": [
    { "role": "system", "content": "You are a terse assistant. One sentence max." },
    { "role": "user", "content": "Why is Cerebras inference fast?" }
  ],
  "max_completion_tokens": 128,
  "temperature": 0.3,
  "reasoning_effort": "low"
}
```

**Result (abridged):**

```json
{
  "id": "chatcmpl-...",
  "object": "chat.completion",
  "model": "gpt-oss-120b",
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "It runs on the Wafer-Scale Engine, keeping the whole model on a single giant chip so tokens stream out with very low latency.",
        "reasoning": "The user asks about speed; the key factor is the Wafer-Scale Engine and on-chip memory..."
      }
    }
  ],
  "usage": { "prompt_tokens": 31, "completion_tokens": 29, "total_tokens": 60 },
  "time_info": { "queue_time": 0.0002, "prompt_time": 0.003, "completion_time": 0.011, "total_time": 0.02 }
}
```

## What to read

- **Answer:** `choices[0].message.content`.
- **Reasoning (optional):** `choices[0].message.reasoning` — present for reasoning models; ignore it for the user-facing reply.
- **Speed:** `time_info` shows the queue/prompt/completion timing for this request.

## Tuning tips

- Set `reasoning_effort` to `low` for speed, `high` for harder questions (uses more tokens — raise `max_completion_tokens` accordingly).
- Use `seed` for reproducible sampling, and `stop` to cut off at a delimiter.
- For strict JSON output, add `"response_format": {"type": "json_object"}`.

---
title: Models
---

# Models

```
GET https://api.cerebras.ai/v1/models
```

Lists the models available to **your** account. OpenAI-compatible list shape.

**Headers**

```
Authorization: Bearer YOUR_CEREBRAS_API_KEY
```

## Request

```bash
curl https://api.cerebras.ai/v1/models \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY"
```

## Response

```json
{
  "object": "list",
  "data": [
    {"id": "gpt-oss-120b", "object": "model", "created": 0, "owned_by": "Cerebras"},
    {"id": "zai-glm-4.7", "object": "model", "created": 0, "owned_by": "Cerebras"}
  ]
}
```

| Field             | Description                                        |
|-------------------|----------------------------------------------------|
| `object`          | Always `list` at the top level.                    |
| `data[].id`       | Model ID to pass as `model` in requests.           |
| `data[].object`   | Always `model`.                                    |
| `data[].created`  | Creation timestamp (often `0` on Cerebras).        |
| `data[].owned_by` | Owner, e.g. `Cerebras`.                            |

## The Lineup

> **Availability varies by account and tier.** The list below is indicative, not a contract. **Always call `GET /v1/models` with your own key** to see what you can actually call.

### Standard self-serve

These are the models typically available on a standard self-serve account:

| Model ID       | Notes                              |
|----------------|------------------------------------|
| `gpt-oss-120b` | Reasoning model. Returns `message.reasoning`. |
| `zai-glm-4.7`  | Reasoning model. Returns `message.reasoning`. |

### Dedicated / partner allocations

Available through dedicated deployments or partner arrangements (IDs and availability subject to change):

| Family            | Examples                                              |
|-------------------|-------------------------------------------------------|
| Llama 3.1 / 3.3   | `llama3.1-8b`, `llama-3.3-70b`                         |
| Llama 4           | Llama 4 Scout, Llama 4 Maverick                       |
| Qwen-3            | Qwen-3 variants                                       |
| Qwen-3 Coder      | `qwen-3-coder-480b`                                   |

If you request a model you don't have access to, you get a **404** with a flat error body:

```json
{
  "message": "Model llama3.1-8b does not exist or you do not have access to it.",
  "type": "not_found_error",
  "param": "model",
  "code": "model_not_found"
}
```

## Context Windows

Context window sizes differ by model. Larger context generally costs more tokens (and on reasoning models, reasoning tokens count toward your completion budget). Check the model's listing in the Cerebras Cloud console for the exact context window before sending long prompts, and size `max_completion_tokens` so prompt + completion stays within the window.

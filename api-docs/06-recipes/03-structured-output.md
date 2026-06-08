---
title: "Recipe: Structured Output"
---

# Recipe: Structured Output (JSON Schema)

Force the model to return JSON that conforms to a schema using `response_format`.

## curl — `json_schema`

```bash
curl https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer YOUR_CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss-120b",
    "messages": [
      {"role": "system", "content": "Extract structured data."},
      {"role": "user", "content": "Ada Lovelace, born 1815, is a mathematician."}
    ],
    "response_format": {
      "type": "json_schema",
      "json_schema": {
        "name": "person",
        "strict": true,
        "schema": {
          "type": "object",
          "properties": {
            "name": {"type": "string"},
            "birth_year": {"type": "integer"},
            "occupation": {"type": "string"}
          },
          "required": ["name", "birth_year", "occupation"],
          "additionalProperties": false
        }
      }
    }
  }'
```

The `content` will be a JSON string matching the schema:

```json
{"name": "Ada Lovelace", "birth_year": 1815, "occupation": "mathematician"}
```

## Python (OpenAI SDK)

```python
import json
from openai import OpenAI

client = OpenAI(api_key="YOUR_CEREBRAS_API_KEY", base_url="https://api.cerebras.ai/v1")

schema = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "birth_year": {"type": "integer"},
        "occupation": {"type": "string"},
    },
    "required": ["name", "birth_year", "occupation"],
    "additionalProperties": False,
}

resp = client.chat.completions.create(
    model="gpt-oss-120b",
    messages=[
        {"role": "system", "content": "Extract structured data."},
        {"role": "user", "content": "Ada Lovelace, born 1815, is a mathematician."},
    ],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "person", "strict": True, "schema": schema},
    },
)

data = json.loads(resp.choices[0].message.content)
print(data["name"], data["birth_year"])
```

## `json_object` mode (looser)

If you only need *valid* JSON without a fixed schema, use `json_object`. Instruct the model on the desired shape in the prompt.

```json
"response_format": {"type": "json_object"}
```

## Tips

- Set `"strict": true` to enforce the schema exactly.
- Use `"additionalProperties": false` and list every field in `required` for the most reliable extraction.
- Always `json.loads` the `content` — it is returned as a JSON **string**, not a parsed object.
- On reasoning models, the schema constrains `message.content`; `message.reasoning` remains free-form text.

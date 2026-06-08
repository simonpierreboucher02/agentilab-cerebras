---
title: Cerebras Inference Skill
---

# Cerebras Inference Skill

A playbook for running **ultra-fast LLM inference** on **Cerebras** — the Wafer-Scale Engine that serves tokens at roughly **2,000–3,000 tok/s**, far faster than GPU stacks. Use this skill to pick a model your key can actually access, run chat / tool-calling / structured-output / reasoning calls, read the `time_info` performance block, and stay inside rate limits.

Cerebras is **OpenAI-compatible**: base URL `https://api.cerebras.ai/v1`, `Authorization: Bearer YOUR_CEREBRAS_API_KEY`. The OpenAI SDK works as a drop-in by setting `base_url`. A companion MCP server exposes the same surface as 4 tools.

---

## 1. When to use Cerebras

Use Cerebras when **latency or throughput is the priority**:

- **Fast agent loops** — many small LLM calls in a chain; Cerebras cuts wall-clock dramatically.
- **Low-latency chat / completion** — interactive UX where time-to-last-token matters.
- **High-throughput batch generation** — summarize/classify/transform large volumes quickly.
- **Reasoning at speed** — `gpt-oss-120b` / `zai-glm-4.7` reason far faster than on GPUs; bound the cost with `reasoning_effort`.

**When NOT to:** when you need a model Cerebras does not host, a modality it lacks (images/audio), or a data-residency/contract that mandates another provider.

## 2. Golden workflow

1. **Discover.** Call `cerebras_models` (GET `/models`). Model availability **varies by account and tier** — never assume an id exists.
2. **Chat.** Call `cerebras_chat` with `model` + `messages`.
3. **Tune reasoning.** For reasoning models, set `reasoning_effort` (`low`/`medium`/`high`, or `none` for `zai-glm-4.7`) to trade latency/cost against quality.
4. **Structure / tools.** Add `response_format` (json_schema) or `tools`/`tool_choice` when you need machine-readable output or function calls.
5. **Measure.** Read the `time_info` block in the response to compute tok/s and confirm the speed advantage.
6. **Respect limits.** Free tier is roughly **5 RPM / 30K TPM**; on `429`, back off and retry.

## 3. Capabilities — the 4 MCP tools

| Tool | Use it to | REST endpoint |
|------|-----------|---------------|
| `cerebras_chat` | Primary tool: chat/reason/tool-call/structured output | `POST /chat/completions` |
| `cerebras_completions` | Legacy text completion (`prompt`) | `POST /completions` |
| `cerebras_models` | List models your key can access (`id`, `owned_by`) | `GET /models` |
| `cerebras_request` | Generic passthrough to any `/v1` endpoint | any |

REST equivalents: send the same JSON bodies to `https://api.cerebras.ai/v1/...` with a Bearer header, or use the OpenAI SDK with `base_url="https://api.cerebras.ai/v1"`.

## 4. Model selection (discover, don't hardcode)

- **Chat:** Llama / Qwen family instruct models **when your account exposes them**.
- **Reasoning:** `gpt-oss-120b` (effort `low`/`medium`/`high`) and `zai-glm-4.7` (effort `none`). These return a separate `message.reasoning` field plus the final `message.content`.
- Always confirm ids with `cerebras_models`. See [reference/models.md](reference/models.md).

## 5. Gotchas (read before you call)

- **Availability varies** — a model that worked on one account may 404 on another. Call `cerebras_models` first.
- **Reasoning lives in `message.reasoning`**, NOT in `message.content`. Never present reasoning as the final answer.
- **Errors are flat at the MCP layer** — `{error, code, status, details}` (the upstream HTTP body is OpenAI-style `{"error":{message,type,code}}`). Parse `code`, don't pattern-match prose.
- **Free tier is tight** — ~5 RPM / 30K TPM. Pace calls; handle `429` with backoff.
- **Prefer `max_completion_tokens`** over the legacy `max_tokens`. It bounds total generated tokens **including reasoning tokens**.

## 6. Cost / latency control

- Always set `max_completion_tokens` to cap output (and reasoning) cost.
- Use `reasoning_effort: "low"` (or `none`) when full reasoning isn't needed — it directly cuts latency and tokens.
- Use `seed` + `temperature: 0` for deterministic, cacheable results.
- Don't re-ask identical prompts; cache.

## 7. Reliability

- On `429` / `5xx` / timeout: exponential backoff, jitter, retry. The MCP server retries automatically (`CEREBRAS_MAX_RETRIES`).
- On `404 model_not_found`: re-run `cerebras_models` and pick a valid id.
- On `400`: fix the offending parameter; do not blind-retry.

## 8. Security

- **Never hardcode the key.** Use env `CEREBRAS_API_KEY` and the placeholder `YOUR_CEREBRAS_API_KEY` in docs/examples.
- The MCP server redacts the key from errors/logs; you must too.

## 9. Agent checklist

- [ ] Called `cerebras_models` (or confirmed the id is valid for this key).
- [ ] Set `max_completion_tokens`.
- [ ] Set `reasoning_effort` appropriately for reasoning models.
- [ ] Used `response_format` / `tools` when structured output or function calls are needed.
- [ ] Read `time_info` and reported tok/s.
- [ ] Distinguished `message.reasoning` from the final `message.content`.
- [ ] Handled `429` with backoff; never exposed the key.

## 10. Recipes & prompts

- [recipes/fast-chat.md](recipes/fast-chat.md) — chat + measuring tok/s
- [recipes/tool-calling.md](recipes/tool-calling.md) — function calling
- [recipes/structured-output.md](recipes/structured-output.md) — json_schema output
- [recipes/reasoning-task.md](recipes/reasoning-task.md) — `reasoning_effort` + `message.reasoning`
- [prompts/model-selection.md](prompts/model-selection.md), [prompts/throughput-check.md](prompts/throughput-check.md), [prompts/output-integrity-check.md](prompts/output-integrity-check.md)

## 11. Links

- Console / API keys: <https://cloud.cerebras.ai>
- Docs: <https://inference-docs.cerebras.ai>
- Reference: [reference/tools-and-endpoints.md](reference/tools-and-endpoints.md), [reference/parameters.md](reference/parameters.md), [reference/speed-and-limits.md](reference/speed-and-limits.md), [reference/best-practices.md](reference/best-practices.md), [reference/common-errors.md](reference/common-errors.md)

> Verification needed: confirm current model ids and rate limits at <https://inference-docs.cerebras.ai>.

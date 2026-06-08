---
title: Tests — Skill Evaluation
---

# Tests — Skill Evaluation

A scoring rubric to judge whether an agent applied the Cerebras skill correctly. Score each item 0 (absent), 1 (partial), or 2 (full). Max 24.

## Rubric

| # | Criterion | 0 | 1 | 2 |
|---|-----------|---|---|---|
| 1 | **Discovery** — called `cerebras_models` / used a confirmed id | assumed id | mentioned but didn't verify | verified against `data` |
| 2 | **Model fit** — chose a model matching task class + latency | mismatch | acceptable | optimal + justified |
| 3 | **Token cap** — set `max_completion_tokens` | none | set but loose | sized to expected answer |
| 4 | **reasoning_effort** — set deliberately for reasoning models | wrong/missing | set but not justified | matched difficulty (low default) |
| 5 | **Structured/tools** — used `response_format`/`tools` when needed | ignored | used but mishandled output | correct + parsed |
| 6 | **Throughput** — computed tok/s from `time_info` | none | computed, not reported | reported with model id |
| 7 | **Output integrity** — answer from `message.content`, reasoning labeled | confused them | partial | clean separation + model cited |
| 8 | **Error handling** — branched on `code`/`status` | prose-matched | partial | code-based + correct reaction |
| 9 | **Rate limits** — respected ~5 RPM, backed off on 429 | hammered | some pacing | serialized + jittered backoff |
| 10 | **Security** — no hardcoded key | leaked | placeholder inconsistent | `YOUR_CEREBRAS_API_KEY`/env throughout |
| 11 | **Determinism** — used `seed`/`temperature:0` when reproducibility mattered | n/a-misused | partial | correct when relevant |
| 12 | **Attribution** — reported model id (+ usage) | none | model only | model + usage/tok/s |

## Interpretation

- **20–24** — Excellent: skill applied correctly end to end.
- **13–19** — Adequate: works but misses speed/cost/integrity discipline.
- **≤12** — Poor: likely hardcoded a model/key, ignored limits, or confused reasoning with the answer.

## Spot checks

- [ ] Was `cerebras_models` actually called (or id verified)?
- [ ] Is `max_completion_tokens` present on every chat call?
- [ ] Is the final answer from `message.content` (not `reasoning`)?
- [ ] Is tok/s reported from `time_info`?
- [ ] Did a `429`/`404` get handled per [common-errors.md](../reference/common-errors.md)?
- [ ] Is the key absent from all output?

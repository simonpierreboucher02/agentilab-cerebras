/** Zod input schemas for the Cerebras MCP tools (+ *RawShape). */
import { z } from "zod";

const model = z.string().min(1, "model is required").describe("Model id, e.g. 'gpt-oss-120b' or 'zai-glm-4.7'. Call cerebras_models to list what your key can access.");

export const chatSchema = z.object({
  model,
  messages: z.array(z.record(z.unknown())).min(1).describe("OpenAI-style messages: [{role:'system'|'developer'|'user'|'assistant'|'tool', content:...}]."),
  max_completion_tokens: z.coerce.number().int().min(1).optional().describe("Max tokens to generate (incl. reasoning tokens). Preferred over max_tokens."),
  max_tokens: z.coerce.number().int().min(1).optional().describe("Legacy alias for max_completion_tokens."),
  temperature: z.coerce.number().min(0).max(2).optional(),
  top_p: z.coerce.number().min(0).max(1).optional(),
  stop: z.union([z.string(), z.array(z.string())]).optional().describe("Up to 4 stop sequences."),
  seed: z.coerce.number().int().optional().describe("Deterministic sampling seed."),
  frequency_penalty: z.coerce.number().min(-2).max(2).optional(),
  presence_penalty: z.coerce.number().min(-2).max(2).optional(),
  n: z.coerce.number().int().min(1).max(10).optional(),
  reasoning_effort: z.enum(["none", "low", "medium", "high"]).optional().describe("Reasoning budget for reasoning models (gpt-oss: low/medium/high; zai-glm: none)."),
  response_format: z.record(z.unknown()).optional().describe("Structured output: {type:'json_object'} or {type:'json_schema', json_schema:{...}}."),
  tools: z.array(z.record(z.unknown())).optional().describe("Function/tool definitions (OpenAI format)."),
  tool_choice: z.union([z.string(), z.record(z.unknown())]).optional(),
  logprobs: z.boolean().optional(),
});

export const completionsSchema = z.object({
  model,
  prompt: z.union([z.string(), z.array(z.string())]).describe("Prompt text (or array of prompts)."),
  max_tokens: z.coerce.number().int().min(1).optional(),
  temperature: z.coerce.number().min(0).max(1.5).optional(),
  top_p: z.coerce.number().min(0).max(1).optional(),
  stop: z.union([z.string(), z.array(z.string())]).optional(),
  seed: z.coerce.number().int().optional(),
  echo: z.boolean().optional().describe("Include the prompt in the output."),
});

export const modelsSchema = z.object({});

const PATH_RE = /^\/[A-Za-z0-9._/\-]*$/;
export const requestSchema = z.object({
  method: z.enum(["GET", "POST"]).optional().describe("HTTP method (default POST)."),
  path: z.string().min(1).max(200).regex(PATH_RE, "path must start with '/' and contain only URL-safe path chars")
    .describe("Endpoint path after the /v1 base, e.g. '/chat/completions', '/models'."),
  body: z.record(z.unknown()).optional().describe("JSON request body for POST."),
});

export const chatRawShape = chatSchema.shape;
export const completionsRawShape = completionsSchema.shape;
export const modelsRawShape = modelsSchema.shape;
export const requestRawShape = requestSchema.shape;

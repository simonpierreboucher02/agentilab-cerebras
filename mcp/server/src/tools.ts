/** Cerebras MCP tools: handlers + registrations. */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CerebrasClient, JsonBody } from "./cerebras-client.js";
import { validateInput } from "./utils/validation.js";
import { toToolContent } from "./utils/format.js";
import { toToolError } from "./errors.js";
import * as S from "./schemas.js";

export const TOOL_NAMES = [
  "cerebras_chat",
  "cerebras_completions",
  "cerebras_models",
  "cerebras_request",
] as const;

function body<T extends Record<string, unknown>>(obj: T, omit: string[] = []): JsonBody {
  const out: JsonBody = {};
  for (const [k, v] of Object.entries(obj)) {
    if (omit.includes(k) || v === undefined) continue;
    out[k] = v;
  }
  return out;
}

export async function handleChat(c: CerebrasClient, args: unknown) {
  try {
    const p = validateInput(S.chatSchema, args, "cerebras_chat");
    return toToolContent(await c.chat({ ...body(p), stream: false }), `chat ${p.model}`);
  } catch (e) { return toToolError(e); }
}

export async function handleCompletions(c: CerebrasClient, args: unknown) {
  try {
    const p = validateInput(S.completionsSchema, args, "cerebras_completions");
    return toToolContent(await c.completions({ ...body(p), stream: false }), `completions ${p.model}`);
  } catch (e) { return toToolError(e); }
}

export async function handleModels(c: CerebrasClient, args: unknown) {
  try {
    validateInput(S.modelsSchema, args, "cerebras_models");
    return toToolContent(await c.models(), "models");
  } catch (e) { return toToolError(e); }
}

export async function handleRequest(c: CerebrasClient, args: unknown) {
  try {
    const p = validateInput(S.requestSchema, args, "cerebras_request");
    return toToolContent(
      await c.requestEndpoint({ method: p.method ?? "POST", path: p.path, ...(p.body !== undefined ? { body: p.body as JsonBody } : {}) }),
      `${p.method ?? "POST"} ${p.path}`,
    );
  } catch (e) { return toToolError(e); }
}

const D = {
  chat: "Ultra-fast OpenAI-compatible chat completion (POST /chat/completions) on the Cerebras Wafer-Scale Engine. Supply `model` (e.g. gpt-oss-120b, zai-glm-4.7) + `messages`; supports temperature/top_p/stop/seed, tool calling (`tools`/`tool_choice`), structured output (`response_format`), and `reasoning_effort` for reasoning models. Reasoning models also return `message.reasoning`. Response includes a `time_info` performance block.",
  completions: "OpenAI-compatible legacy text completion (POST /completions). Supply `model` + `prompt`. Prefer cerebras_chat for instruct/reasoning models.",
  models: "List the models your API key can access (GET /models): id, owned_by. Availability varies by account/tier.",
  request: "Generic Cerebras passthrough — call ANY endpoint not covered by a dedicated tool. Provide `path` (after the /v1 base, e.g. '/chat/completions'), optional `method` (default POST) and `body`. The Authorization header is added automatically.",
} as const;

export function registerAll(server: McpServer, c: CerebrasClient): void {
  server.registerTool("cerebras_chat", { description: D.chat, inputSchema: S.chatRawShape }, (a: unknown) => handleChat(c, a));
  server.registerTool("cerebras_completions", { description: D.completions, inputSchema: S.completionsRawShape }, (a: unknown) => handleCompletions(c, a));
  server.registerTool("cerebras_models", { description: D.models, inputSchema: S.modelsRawShape }, (a: unknown) => handleModels(c, a));
  server.registerTool("cerebras_request", { description: D.request, inputSchema: S.requestRawShape }, (a: unknown) => handleRequest(c, a));
}

/**
 * Configuration for the Cerebras MCP server. The API key is read from
 * `CEREBRAS_API_KEY` (preferred) or `CEREBRAS_TOKEN` (alias).
 */
export type Config = { apiKey: string; baseUrl: string; timeoutMs: number; maxRetries: number };

const DEFAULT_BASE_URL = "https://api.cerebras.ai/v1";
const DEFAULT_TIMEOUT_MS = 60000;
const DEFAULT_MAX_RETRIES = 3;

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const v = Number(raw);
  if (!Number.isFinite(v) || !Number.isInteger(v) || v < 0) throw new Error(`Invalid value for ${name}: "${raw}". Expected a non-negative integer.`);
  return v;
}

export function loadConfig(): Config {
  const apiKey = process.env.CEREBRAS_API_KEY?.trim() || process.env.CEREBRAS_TOKEN?.trim();
  if (!apiKey) {
    throw new Error("Missing required environment variable CEREBRAS_API_KEY (or CEREBRAS_TOKEN). Get one at https://cloud.cerebras.ai (see .env.example).");
  }
  const baseUrlRaw = process.env.CEREBRAS_API_BASE_URL?.trim();
  const baseUrl = (baseUrlRaw && baseUrlRaw.length > 0 ? baseUrlRaw : DEFAULT_BASE_URL).replace(/\/+$/, "");
  return { apiKey, baseUrl, timeoutMs: intEnv("CEREBRAS_TIMEOUT_MS", DEFAULT_TIMEOUT_MS), maxRetries: intEnv("CEREBRAS_MAX_RETRIES", DEFAULT_MAX_RETRIES) };
}

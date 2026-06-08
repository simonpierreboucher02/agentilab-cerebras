/**
 * Typed errors for the Cerebras MCP server. Cerebras returns OpenAI-style
 * error bodies `{"error":{"message","type","param","code"}}` with real HTTP
 * status codes. `mapHttpError` maps them; `toToolError` renders an MCP-safe,
 * key-redacted tool error.
 */
import { redact, redactObject } from "./utils/sanitize.js";

export type CerebrasErrorCode =
  | "auth_error" | "validation_error" | "rate_limit_error"
  | "timeout_error" | "server_error" | "network_error" | "not_found_error" | "unknown_error";

export class CerebrasError extends Error {
  public readonly status?: number;
  public readonly code: CerebrasErrorCode;
  public readonly details?: unknown;
  constructor(message: string, code: CerebrasErrorCode, options?: { status?: number; details?: unknown; cause?: unknown }) {
    super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.code = code;
    this.status = options?.status;
    this.details = options?.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
export class CerebrasAuthError extends CerebrasError {
  constructor(m: string, o?: { status?: number; details?: unknown }) { super(m, "auth_error", { status: o?.status ?? 401, details: o?.details }); }
}
export class CerebrasValidationError extends CerebrasError {
  constructor(m: string, o?: { status?: number; details?: unknown }) { super(m, "validation_error", { status: o?.status ?? 400, details: o?.details }); }
}
export class CerebrasNotFoundError extends CerebrasError {
  constructor(m: string, o?: { status?: number; details?: unknown }) { super(m, "not_found_error", { status: o?.status ?? 404, details: o?.details }); }
}
export class CerebrasRateLimitError extends CerebrasError {
  constructor(m: string, o?: { status?: number; details?: unknown }) { super(m, "rate_limit_error", { status: o?.status ?? 429, details: o?.details }); }
}
export class CerebrasTimeoutError extends CerebrasError {
  constructor(m: string, o?: { details?: unknown; cause?: unknown }) { super(m, "timeout_error", { details: o?.details, cause: o?.cause }); }
}
export class CerebrasServerError extends CerebrasError {
  constructor(m: string, o?: { status?: number; details?: unknown }) { super(m, "server_error", { status: o?.status ?? 500, details: o?.details }); }
}

function extractMessage(body: unknown, fallback: string): string {
  if (typeof body === "string" && body.trim()) return body.slice(0, 500);
  if (body && typeof body === "object") {
    const o = body as Record<string, unknown>;
    const err = o.error;
    if (err && typeof err === "object" && typeof (err as Record<string, unknown>).message === "string") {
      return (err as Record<string, unknown>).message as string;
    }
    if (typeof err === "string" && err.trim()) return err;
    for (const k of ["message", "detail"]) {
      if (typeof o[k] === "string" && (o[k] as string).trim()) return o[k] as string;
    }
  }
  return fallback;
}

export function mapHttpError(status: number, body: unknown): CerebrasError {
  const details = redactObject(body);
  const m = redact(extractMessage(body, `Cerebras error (HTTP ${status}).`));
  if (status === 401 || status === 403) return new CerebrasAuthError(m, { status, details });
  if (status === 404) return new CerebrasNotFoundError(m, { status, details });
  if (status === 400 || status === 422) return new CerebrasValidationError(m, { status, details });
  if (status === 429) return new CerebrasRateLimitError(m, { status, details });
  if (status >= 500) return new CerebrasServerError(m, { status, details });
  return new CerebrasError(m, "unknown_error", { status, details });
}

export type ToolErrorResult = { isError: true; content: Array<{ type: "text"; text: string }> };

export function toToolError(err: unknown): ToolErrorResult {
  let payload: { error: string; code: CerebrasErrorCode; status?: number; details?: unknown };
  if (err instanceof CerebrasError) payload = { error: err.message, code: err.code, status: err.status, details: err.details };
  else if (err instanceof Error) payload = { error: err.message, code: "unknown_error" };
  else payload = { error: "Unknown error", code: "unknown_error", details: err };
  return { isError: true, content: [{ type: "text", text: JSON.stringify(redactObject(payload), null, 2) }] };
}

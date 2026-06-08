/**
 * HTTP client for the Cerebras Inference API (OpenAI-compatible).
 *
 * Auth: `Authorization: Bearer <key>`. Base URL includes `/v1`; methods target
 * `/chat/completions`, `/completions`, `/models`. Error bodies are flat
 * (`{message,type,param,code}`) with real HTTP status; non-2xx are mapped to
 * typed errors and 429/5xx/timeout/network are retried with backoff.
 */
import type { Config } from "./config.js";
import { mapHttpError, CerebrasError, CerebrasTimeoutError } from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

export type JsonBody = Record<string, unknown>;
export type HttpMethod = "GET" | "POST";

export interface RequestParams {
  method?: HttpMethod;
  path: string;
  body?: JsonBody;
}

export class CerebrasClient {
  private readonly cfg: Config;
  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  chat(body: JsonBody): Promise<unknown> { return this.request({ method: "POST", path: "/chat/completions", body }); }
  completions(body: JsonBody): Promise<unknown> { return this.request({ method: "POST", path: "/completions", body }); }
  models(): Promise<unknown> { return this.request({ method: "GET", path: "/models" }); }

  requestEndpoint(p: RequestParams): Promise<unknown> {
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request({ ...p, path });
  }

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const h: Record<string, string> = { Authorization: `Bearer ${this.cfg.apiKey}`, Accept: "application/json" };
    if (method === "POST") h["Content-Type"] = "application/json";
    return h;
  }

  private async request({ method = "GET", path, body }: RequestParams): Promise<unknown> {
    const url = `${this.cfg.baseUrl}${path}`;
    const headers = this.buildHeaders(method);
    const serialized = method === "POST" && body !== undefined ? JSON.stringify(body) : undefined;

    return withRetry(
      async () => {
        logger.debug("cerebras request", { method, path });
        let response: Response;
        try {
          response = await withTimeout(`cerebras ${method} ${path}`, this.cfg.timeoutMs, (signal) =>
            fetch(url, { method, signal, headers, ...(serialized !== undefined ? { body: serialized } : {}) }),
          );
        } catch (err) {
          if (err instanceof CerebrasError) throw err;
          if (err instanceof Error && err.name === "AbortError") {
            throw new CerebrasTimeoutError(`Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`, { cause: err });
          }
          throw new CerebrasError(
            `Network error contacting Cerebras ${path}: ${err instanceof Error ? err.message : String(err)}`,
            "network_error", { cause: err },
          );
        }
        const parsed = await this.parseBody(response);
        if (!response.ok) throw mapHttpError(response.status, parsed);
        return parsed;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof CerebrasError &&
          (err.code === "rate_limit_error" || err.code === "server_error" ||
           err.code === "timeout_error" || err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) return undefined;
    try { return JSON.parse(text); } catch { return text; }
  }
}

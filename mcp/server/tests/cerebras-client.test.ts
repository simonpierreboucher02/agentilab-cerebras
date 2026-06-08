import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CerebrasClient } from "../src/cerebras-client.js";
import { CerebrasAuthError, CerebrasNotFoundError, CerebrasValidationError } from "../src/errors.js";
import { registerSecret } from "../src/utils/sanitize.js";
import type { Config } from "../src/config.js";

const cfg: Config = { apiKey: "csk-abcdefghij1234567890klmnopqrstuv", baseUrl: "https://api.cerebras.ai/v1", timeoutMs: 5000, maxRetries: 0 };

let lastUrl = ""; let lastInit: RequestInit | undefined;
function mock(body: unknown, status = 200) {
  vi.stubGlobal("fetch", vi.fn((url: string | URL, init?: RequestInit) => {
    lastUrl = String(url); lastInit = init;
    return Promise.resolve(new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));
  }));
}
beforeEach(() => { lastUrl = ""; lastInit = undefined; });
afterEach(() => { vi.restoreAllMocks(); });

describe("requests", () => {
  it("chat posts to /v1/chat/completions with Bearer", async () => {
    mock({ choices: [] });
    await new CerebrasClient(cfg).chat({ model: "gpt-oss-120b", messages: [] });
    expect(lastUrl).toBe("https://api.cerebras.ai/v1/chat/completions");
    expect((lastInit?.headers as Record<string, string>).Authorization).toBe("Bearer csk-abcdefghij1234567890klmnopqrstuv");
  });
  it("models is a GET to /v1/models", async () => {
    mock({ object: "list", data: [] });
    await new CerebrasClient(cfg).models();
    expect(lastUrl).toBe("https://api.cerebras.ai/v1/models");
    expect(lastInit?.method).toBe("GET");
  });
});

describe("flat error mapping", () => {
  it("404 model_not_found (flat body) -> not found, message extracted", async () => {
    mock({ message: "Model llama3.1-8b does not exist or you do not have access to it.", type: "not_found_error", param: "model", code: "model_not_found" }, 404);
    await expect(new CerebrasClient(cfg).chat({ model: "llama3.1-8b", messages: [] })).rejects.toMatchObject({ message: /does not exist/, code: "not_found_error" });
    await expect(new CerebrasClient(cfg).chat({ model: "x", messages: [] })).rejects.toBeInstanceOf(CerebrasNotFoundError);
  });
  it("401 -> auth", async () => {
    mock({ message: "Wrong API Key", type: "authentication_error" }, 401);
    await expect(new CerebrasClient(cfg).models()).rejects.toBeInstanceOf(CerebrasAuthError);
  });
  it("400 -> validation", async () => {
    mock({ message: "bad", type: "invalid_request_error" }, 400);
    await expect(new CerebrasClient(cfg).chat({ model: "m", messages: [] })).rejects.toBeInstanceOf(CerebrasValidationError);
  });
});

describe("secret redaction", () => {
  it("never leaks the key from an error", async () => {
    registerSecret("csk-abcdefghij1234567890klmnopqrstuv");
    mock({ message: "bad key csk-abcdefghij1234567890klmnopqrstuv" }, 401);
    try { await new CerebrasClient(cfg).models(); throw new Error("should throw"); }
    catch (err) {
      const text = JSON.stringify(err instanceof Error ? { m: err.message, d: (err as { details?: unknown }).details } : err);
      expect(text).not.toContain("csk-abcdefghij1234567890klmnopqrstuv");
    }
  });
});

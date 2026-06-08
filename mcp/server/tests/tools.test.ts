import { describe, it, expect, vi } from "vitest";
import { handleChat, handleModels, handleRequest } from "../src/tools.js";
import type { CerebrasClient } from "../src/cerebras-client.js";

function stub() {
  const base = {
    chat: vi.fn().mockResolvedValue({ choices: [{ message: { content: "PONG" } }], usage: {} }),
    completions: vi.fn().mockResolvedValue({ choices: [] }),
    models: vi.fn().mockResolvedValue({ object: "list", data: [{ id: "gpt-oss-120b" }] }),
    requestEndpoint: vi.fn().mockResolvedValue({ ok: true }),
  };
  return base as unknown as CerebrasClient & typeof base;
}
const lastBody = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls[0][0];
const textOf = (r: { content: { text: string }[] }) => r.content.map((c) => c.text).join("\n");

describe("handleChat", () => {
  it("forces stream:false and passes params", async () => {
    const c = stub();
    await handleChat(c, { model: "gpt-oss-120b", messages: [{ role: "user", content: "hi" }], reasoning_effort: "low" });
    expect(lastBody(c.chat)).toMatchObject({ model: "gpt-oss-120b", stream: false, reasoning_effort: "low" });
  });
  it("errors on empty messages", async () => {
    const c = stub();
    const r = await handleChat(c, { model: "m", messages: [] });
    expect((r as { isError?: boolean }).isError).toBe(true);
    expect(c.chat).not.toHaveBeenCalled();
  });
});

describe("handleModels", () => {
  it("calls models()", async () => {
    const c = stub();
    const r = await handleModels(c, {});
    expect(c.models).toHaveBeenCalled();
    expect(textOf(r)).toContain("gpt-oss-120b");
  });
});

describe("handleRequest", () => {
  it("defaults POST and forwards path/body", async () => {
    const c = stub();
    await handleRequest(c, { path: "/chat/completions", body: { model: "x" } });
    expect(lastBody(c.requestEndpoint)).toMatchObject({ method: "POST", path: "/chat/completions" });
  });
  it("rejects a query-string path", async () => {
    const c = stub();
    const r = await handleRequest(c, { path: "/models?x=1" });
    expect((r as { isError?: boolean }).isError).toBe(true);
    expect(c.requestEndpoint).not.toHaveBeenCalled();
  });
});

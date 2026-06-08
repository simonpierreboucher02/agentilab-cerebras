import { describe, it, expect } from "vitest";
import { chatSchema, completionsSchema, requestSchema } from "../src/schemas.js";

describe("chatSchema", () => {
  it("requires model + non-empty messages", () => {
    expect(chatSchema.safeParse({ model: "gpt-oss-120b", messages: [{ role: "user", content: "hi" }] }).success).toBe(true);
    expect(chatSchema.safeParse({ model: "m", messages: [] }).success).toBe(false);
    expect(chatSchema.safeParse({ messages: [{ role: "user", content: "x" }] }).success).toBe(false);
  });
  it("validates reasoning_effort + temperature range", () => {
    expect(chatSchema.safeParse({ model: "m", messages: [{ role: "user", content: "x" }], reasoning_effort: "high" }).success).toBe(true);
    expect(chatSchema.safeParse({ model: "m", messages: [{ role: "user", content: "x" }], reasoning_effort: "extreme" }).success).toBe(false);
    expect(chatSchema.safeParse({ model: "m", messages: [{ role: "user", content: "x" }], temperature: 3 }).success).toBe(false);
  });
});

describe("completionsSchema", () => {
  it("requires model + prompt", () => {
    expect(completionsSchema.safeParse({ model: "m", prompt: "hi" }).success).toBe(true);
    expect(completionsSchema.safeParse({ model: "m" }).success).toBe(false);
  });
});

describe("requestSchema", () => {
  it("validates safe path", () => {
    expect(requestSchema.safeParse({ path: "/chat/completions", method: "POST" }).success).toBe(true);
    expect(requestSchema.safeParse({ path: "/models?x=1" }).success).toBe(false);
    expect(requestSchema.safeParse({ path: "noslash" }).success).toBe(false);
  });
});

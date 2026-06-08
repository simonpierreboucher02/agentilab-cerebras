/**
 * Live integration smoke test against the real Cerebras API.
 *   CEREBRAS_API_KEY=your-key npx tsx tests/live-integration.ts
 * Never prints the API key.
 */
import { loadConfig } from "../src/config.js";
import { CerebrasClient } from "../src/cerebras-client.js";

function head(label: string, value: unknown): void {
  const s = typeof value === "string" ? value : JSON.stringify(value);
  console.log(`✓ ${label}: ${s.slice(0, 140)}`);
}

async function main(): Promise<void> {
  const c = new CerebrasClient(loadConfig());

  const models = (await c.models()) as { data?: Array<{ id: string }> };
  const ids = (models.data ?? []).map((m) => m.id);
  head("models", ids.join(", "));

  const model = ids[0] ?? "gpt-oss-120b";
  const t0 = Date.now();
  const chat = (await c.chat({
    model, messages: [{ role: "user", content: "Reply with exactly: PONG" }],
    max_completion_tokens: 50, temperature: 0,
  })) as { choices?: Array<{ message?: { content?: string; reasoning?: string } }>; usage?: { total_tokens?: number }; time_info?: { total_time?: number } };
  head("chat", `${chat.choices?.[0]?.message?.content?.trim() || "(see reasoning)"} | tokens=${chat.usage?.total_tokens} | server ${chat.time_info?.total_time}s | wall ${Date.now() - t0}ms`);

  console.log("\nAll live checks passed.");
}

main().catch((err) => { console.error("Live integration failed:", err instanceof Error ? err.message : err); process.exit(1); });

/**
 * Secret-redaction helpers so the Cerebras API key never leaks into logs or
 * tool responses. Cerebras uses `Authorization: Bearer <key>`, so the leak
 * vectors are the Bearer header and the raw key. We redact: the exact configured
 * key (via {@link registerSecret}), `Bearer <token>` substrings, and long
 * alphanumeric token-like strings (requiring a letter so numeric values are
 * not redacted) as a defensive catch-all.
 */
const BEARER_RE = /(Bearer\s+)[A-Za-z0-9._-]+/gi;
const TOKEN_RE = /\b(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{28,}\b/g;
const REDACTED = "[REDACTED]";

let knownSecret: string | undefined;

export function registerSecret(secret: string | undefined): void {
  knownSecret = secret && secret.length >= 8 ? secret : undefined;
}

const SENSITIVE_KEY_RE =
  /(api[-_]?key|api[-_]?token|apikey|authorization|token|secret|password|bearer)/i;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function redact(input: string): string {
  if (typeof input !== "string") return input;
  let out = input;
  if (knownSecret) out = out.replace(new RegExp(escapeRegExp(knownSecret), "g"), REDACTED);
  return out.replace(BEARER_RE, `$1${REDACTED}`).replace(TOKEN_RE, REDACTED);
}

export function redactObject<T>(obj: T, seen = new WeakSet<object>()): T {
  if (obj == null) return obj;
  if (typeof obj === "string") return redact(obj) as unknown as T;
  if (typeof obj !== "object") return obj;
  if (seen.has(obj as object)) return obj;
  seen.add(obj as object);
  if (Array.isArray(obj)) return obj.map((i) => redactObject(i, seen)) as unknown as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEY_RE.test(k) ? REDACTED : redactObject(v, seen);
  }
  return out as unknown as T;
}

export function sanitizeOutput<T>(obj: T): T {
  return redactObject(obj);
}

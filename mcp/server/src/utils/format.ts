/**
 * Shared formatting for tool results so every tool returns consistent,
 * agent-friendly MCP content.
 *
 * Cerebras tool results are JSON objects (extraction results, decoded HTML, base64
 * screenshots, headers). We JSON-stringify objects/arrays and pass raw strings
 * through unchanged. An empty array gets an explanatory note rather than a bare
 * `[]`.
 */

export interface ToolTextResult {
  // Index signature keeps this structurally compatible with the MCP SDK's
  // tool-handler return type.
  [key: string]: unknown;
  content: { type: "text"; text: string }[];
}

export function toToolContent(result: unknown, context?: string): ToolTextResult {
  // Raw CSV (or any plain-text) body — emit as-is.
  if (typeof result === "string") {
    const text =
      result.trim().length === 0
        ? `No data was returned${context ? ` for ${context}` : ""} (empty response body).`
        : result;
    return { content: [{ type: "text", text }] };
  }

  if (Array.isArray(result) && result.length === 0) {
    return {
      content: [
        {
          type: "text",
          text:
            `No data was returned${context ? ` for ${context}` : ""}. ` +
            "The request succeeded but the response was an empty array " +
            "(e.g. no rows in the requested date range, or an unknown symbol).",
        },
      ],
    };
  }

  return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
}

/**
 * Remote Entelechy MCP Client for Cletus MAS
 * Executes direct HTTP JSON-RPC tool calls against the Entelechy MCP server on Railway.
 * Default Endpoint: https://entelechy-production-8045.up.railway.app/mcp
 */

export interface EntelechyMcpResponse {
  ok: boolean;
  result?: unknown;
  error?: string;
  endpoint?: string;
}

export async function callRemoteEntelechyMcpTool(
  methodName: string,
  args: Record<string, unknown> = {},
): Promise<EntelechyMcpResponse> {
  const rawUrl = process.env.ENTELECHY_MCP_URL || "https://entelechy-production-8045.up.railway.app/mcp";
  const baseUrl = rawUrl.replace(/\/+$/, "");
  const bankId = process.env.ENTELECHY_BANK_ID || "cletus";
  const targetUrl = `${baseUrl}/${bankId}/`;
  const apiKey = process.env.ENTELECHY_API_KEY || "";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "X-Bank-Id": bankId,
  };

  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "tools/call",
        params: {
          name: methodName,
          arguments: args,
        },
        id: Date.now(),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        endpoint: targetUrl,
        error: `Entelechy MCP HTTP ${res.status}: ${errText.slice(0, 200) || res.statusText}`,
      };
    }

    const json = await res.json();
    if (json.error) {
      return {
        ok: false,
        endpoint: targetUrl,
        error: json.error.message || String(json.error),
      };
    }

    return {
      ok: true,
      endpoint: targetUrl,
      result: json.result?.content || json.result,
    };
  } catch (err) {
    return {
      ok: false,
      endpoint: targetUrl,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

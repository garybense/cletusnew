/**
 * Ngrok MCP Server Client for Cletus MAS
 * Connects to https://mcp.ngrok.com/mcp for reading endpoints, Traffic Inspector traffic, usage, and Traffic Policy checks.
 */

const NGROK_MCP_URL = "https://mcp.ngrok.com/mcp";

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: number | string;
  method: string;
  params?: Record<string, unknown>;
}

export async function callNgrokMcpTool(
  toolName: string,
  args: Record<string, unknown>,
  oauthToken?: string,
): Promise<{ ok: boolean; result?: unknown; error?: string }> {
  try {
    const headers: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      "Accept": "application/json, text/event-stream, */*",
      "Content-Type": "application/json",
    };

    if (oauthToken) {
      headers["Authorization"] = `Bearer ${oauthToken}`;
    }

    // 1. Initialize MCP session
    const initPayload: JsonRpcRequest = {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "cletus-ngrok-bridge", version: "1.0.0" },
      },
    };

    const initRes = await fetch(NGROK_MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(initPayload),
      signal: AbortSignal.timeout(15_000),
    });

    const sessionId = initRes.headers.get("Mcp-Session-Id") || initRes.headers.get("mcp-session-id");
    if (sessionId) {
      headers["Mcp-Session-Id"] = sessionId;
    }

    // 2. Call ngrok tool via JSON-RPC tools/call
    const callPayload: JsonRpcRequest = {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: toolName,
        arguments: args,
      },
    };

    const callRes = await fetch(NGROK_MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(callPayload),
      signal: AbortSignal.timeout(20_000),
    });

    if (!callRes.ok) {
      const errText = await callRes.text().catch(() => "");
      return { ok: false, error: `Ngrok MCP HTTP ${callRes.status}: ${errText.slice(0, 300)}` };
    }

    const jsonText = await callRes.text();
    let parsed: any = null;
    for (const line of jsonText.split("\n")) {
      if (line.startsWith("data:")) {
        try {
          parsed = JSON.parse(line.slice(5).trim());
        } catch {}
      }
    }
    if (!parsed) {
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        parsed = { result: jsonText };
      }
    }

    return { ok: true, result: parsed.result ?? parsed };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: `Ngrok MCP call failed: ${msg}` };
  }
}

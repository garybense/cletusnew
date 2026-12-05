/**
 * Cletus MAS Ngrok Tunnel & Webhook Exporter Server Module
 * Manages local ngrok agent tunnels, queries local inspection API (127.0.0.1:4040),
 * and exposes public HTTPS URLs for live carrier webhooks.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export interface NgrokTunnelInfo {
  name: string;
  publicUrl: string;
  proto: string;
  localAddr: string;
}

const NGROK_AUTHTOKEN = "3CwI6eEkeZc1jwNN5tGzW03F8J2_7WqEran5HQQdfsNaPexSa";

export async function fetchActiveNgrokTunnels(): Promise<NgrokTunnelInfo[]> {
  try {
    const res = await fetch("http://127.0.0.1:4040/api/tunnels", {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(3_000),
    });

    if (!res.ok) return [];
    const data = (await res.json()) as { tunnels?: any[] };
    const tunnels = data.tunnels || [];

    return tunnels.map((t) => ({
      name: String(t.name || "default"),
      publicUrl: String(t.public_url || ""),
      proto: String(t.proto || "https"),
      localAddr: String(t.config?.addr || "http://localhost:3000"),
    }));
  } catch {
    return [];
  }
}

export async function logNgrokStatus(sql: Sql): Promise<{ ok: boolean; tunnels: NgrokTunnelInfo[] }> {
  const tunnels = await fetchActiveNgrokTunnels();
  const now = Date.now();

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'ngrok',
      ${`Active ngrok tunnels: ${tunnels.length > 0 ? tunnels.map((t) => t.publicUrl).join(", ") : "None active (use ngrok http 3000 to spawn public ingress)"}`}
    )
  `;

  return { ok: true, tunnels };
}

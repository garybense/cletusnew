import "dotenv/config";
import { getSql } from "@/lib/db";

async function main() {
  const sql = await getSql();
  const logs = await sql<{ id: string; at: number; message: string }>`
    SELECT id, at, message FROM cletus_logs WHERE source = 'telephony' ORDER BY at DESC LIMIT 5
  `;
  console.log("=== TELEPHONY LOGS TELEMETRY ===");
  for (const l of logs) {
    console.log(`[${new Date(Number(l.at)).toISOString()}] ${l.message}`);
  }
}

main().catch(console.error);

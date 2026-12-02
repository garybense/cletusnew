import "dotenv/config";
import { getSql } from "@/lib/db";

async function main() {
  const sql = await getSql();
  const logs = await sql<{ source: string; message: string; at: number }>`
    SELECT source, message, at FROM cletus_logs ORDER BY at DESC LIMIT 10
  `;
  console.log("=== RECENT CLETUS MAS LOGS ===");
  for (const l of logs) {
    console.log(`[${l.source}] ${l.message}`);
  }
}

main().catch(console.error);

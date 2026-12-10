import "dotenv/config";
import { getSql } from "@/lib/db";

async function main() {
  console.log("=== CHECKING ALL RECENT CLETUS DATABASE LOGS ===");
  const sql = await getSql();

  const allLogs = await sql<{ id: string; at: number; level: string; source: string; message: string }>`
    SELECT id, at, level, source, message
    FROM cletus_logs
    ORDER BY at DESC
    LIMIT 25
  `;

  console.log(`Retrieved ${allLogs.length} recent log entries:\n`);

  for (const log of allLogs) {
    const timeStr = new Date(log.at).toISOString();
    console.log(`[${timeStr}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`);
  }
}

main().catch((err) => {
  console.error("Log check error:", err);
  process.exit(1);
});

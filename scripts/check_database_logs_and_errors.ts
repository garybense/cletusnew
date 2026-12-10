/**
 * Queries Cletus database logs for error and warning entries,
 * analyzes recent failures, and prints an error diagnostic report.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";

async function main() {
  console.log("=== CHECKING CLETUS DATABASE LOGS & ERRORS ===");
  const sql = await getSql();

  // Query recent warning and error logs
  const errorLogs = await sql<{ id: string; at: number; level: string; source: string; message: string }>`
    SELECT id, at, level, source, message
    FROM cletus_logs
    WHERE level IN ('error', 'warn')
    ORDER BY at DESC
    LIMIT 30
  `;

  console.log(`Found ${errorLogs.length} error/warn log entries:\n`);

  for (const log of errorLogs) {
    const timeStr = new Date(log.at).toISOString();
    console.log(`[${timeStr}] [${log.level.toUpperCase()}] [${log.source}] ${log.message}`);
  }

  // Query denials
  const denials = await sql<{ id: string; at: number; tool: string; rule: string }>`
    SELECT id, at, tool, rule FROM cletus_denials ORDER BY at DESC LIMIT 10
  `;

  if (denials.length > 0) {
    console.log(`\nFound ${denials.length} policy denials:\n`);
    for (const d of denials) {
      console.log(`[${new Date(d.at).toISOString()}] [DENIAL] Tool: ${d.tool} · Rule: ${d.rule}`);
    }
  }
}

main().catch((err) => {
  console.error("Log check error:", err);
  process.exit(1);
});

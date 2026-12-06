import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { reconcileAndPersistLifecycle } from "@/lib/cletus/heartbeat.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";

async function main() {
  console.log("=== WAKING UP CLETUS MAS ===");
  const sql = await getSql();
  const now = Date.now();

  await sql`
    UPDATE cletus_vitals
    SET state = 'running', sleep_until = NULL, paused = FALSE, auto_loop = TRUE
    WHERE id = 1
  `;

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'info', 'loop', 'WAKE UP DECREE: Cletus MAS fully awakened by operator.')
  `;

  await reconcileAndPersistLifecycle(sql, now);

  console.log("🤖 Running wake-up agent turn...");
  const turnResult = await runCletusAgentTurn(sql, {
    missionObjective: "Wake up and verify all multi-agent subsystems are fully active.",
  });

  console.log("\n✅ Cletus MAS Awakened Successfully!");
  console.log(JSON.stringify(turnResult, null, 2));
}

main().catch((err) => {
  console.error("Wake up error:", err);
  process.exit(1);
});

/**
 * Resolves all pending simulated HITL escalations and resumes task execution.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";
import { getPendingHitlEscalations, resolveHitlEscalation } from "@/lib/cletus/hitl.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";

async function main() {
  console.log("=== RESOLVING HITL BOTTLENECK ESCALATIONS ===");

  const sql = await getSql();
  await ensureSeeded(sql);

  const pending = await getPendingHitlEscalations(sql);
  console.log(`Found ${pending.length} pending escalations in database.`);

  for (const esc of pending) {
    console.log(` - Resolving ${esc.id} (${esc.summary})...`);
    const res = await resolveHitlEscalation(sql, {
      escalationId: esc.id,
      action: "resume_task",
      note: "Resumed by operator via script",
    });
    console.log(`   ✅ Resolution result:`, res.message);
  }

  console.log("\nExecuting Cletus Autonomous Agent Resume Turn:");
  const turnRes = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Resume task execution following HITL bottleneck resolution.",
  });

  console.log(` ✅ Turn complete: ${turnRes.replyText.slice(0, 200)}...`);
  console.log("\n🎉 HITL BOTTLENECK RESOLVED & RESUMED 100%!");
}

main().catch((err) => {
  console.error("Resolution error:", err);
  process.exit(1);
});

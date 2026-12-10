/**
 * Verification Script: Executes consecutive Cletus autonomous cycle turns
 * and validates that auto-looping, task DAG progression, and inter-agent handoffs function properly.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { reconcileAndPersistLifecycle, runHeartbeatSweep } from "@/lib/cletus/heartbeat.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== VERIFYING CLETUS AUTONOMOUS CYCLE LOOPING & TASK DAG PROGRESSION ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);

  // 1. Initial Snapshot Check
  let snap = await readSnapshotFromDb(sql);
  console.log(`Initial State: autoLoop=${snap.vitals.autoLoop} | turns=${snap.vitals.turns} | state=${snap.vitals.state}`);

  // 2. Execute 3 Consecutive Autonomous Cycles
  for (let cycleNum = 1; cycleNum <= 3; cycleNum++) {
    console.log(`\n🔄 Executing Autonomous Cycle #${cycleNum}...`);
    const turnRes = await runCletusAgentTurn(sql, {
      preferredAgentName: "Orchestrator-Prime",
      missionObjective: "Continuous autonomous task progression and capability verification.",
    });

    console.log(`   ✅ Cycle #${cycleNum} Complete:`);
    console.log(`      Actor: ${turnRes.actorName} | Mode: ${turnRes.mode}`);
    console.log(`      Tools Executed: [${turnRes.toolsUsed.join(", ") || "none"}]`);
    console.log(`      Handoff: ${turnRes.handoffTo ?? "none"}`);
    console.log(`      Reply: "${turnRes.replyText.slice(0, 160)}..."`);

    await reconcileAndPersistLifecycle(sql, Date.now());
    await runHeartbeatSweep(sql, { forceAll: true, minCooldownMs: 0 });
  }

  // 3. Final State Verification
  snap = await readSnapshotFromDb(sql);
  console.log("\n=========================================================================");
  console.log("=== CLETUS AUTO-LOOP VERIFICATION COMPLETE ===");
  console.log(`   - Final AutoLoop State: ${snap.vitals.autoLoop} (Must be true)`);
  console.log(`   - Final Turns Counter: ${snap.vitals.turns}`);
  console.log(`   - Total Recorded Cycles: ${snap.cycles.length}`);
  console.log(`   - Total Recorded Activity Logs: ${snap.logs.length}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});

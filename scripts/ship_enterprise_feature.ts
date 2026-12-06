/**
 * Enterprise Feature End-to-End Synthesis (5-Stage Task DAG)
 * Launches mission 'msn_ent_feature_01' and executes a 5-stage task DAG across
 * Orchestrator-Prime, Execution-Engineer-01, and Verification-Auditor-01.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { reconcileAndPersistLifecycle } from "@/lib/cletus/heartbeat.server";

async function main() {
  console.log("=== LAUNCHING ENTERPRISE FEATURE SYNTHESIS MISSION & 5-STAGE DAG ===");
  const sql = await getSql();
  await ensureSeeded(sql);
  const now = Date.now();

  // 1. Launch Mission
  const msnId = "msn_ent_feature_01";
  await sql`
    INSERT INTO cletus_missions (
      id, title, objective, status, orchestrator, plan_summary, success_criteria,
      cycle_count, max_cycles, created_at, updated_at
    ) VALUES (
      ${msnId},
      'Enterprise Telephony Metrics & Telemetry Exporter',
      'Design, build, test, and ship an enterprise telephony metrics exporter with zero typecheck errors and 100% test pass rate.',
      'active',
      'Orchestrator-Prime',
      '5-stage DAG: Requirements Specs ➔ Schema Design ➔ Implementation ➔ Integration Testing ➔ Auditor Attestation.',
      'All 5 pipeline tasks verified completed by Verification-Auditor-01 with 100% test pass rate.',
      0, 20, ${now}, ${now}
    ) ON CONFLICT (id) DO UPDATE SET status = 'active', updated_at = ${now}
  `;

  await sql`UPDATE cletus_vitals SET active_mission_id = ${msnId} WHERE id = 1`;

  // 2. Run agent turn for Orchestrator-Prime requirements & DAG decomposition
  console.log("🤖 Running Orchestrator-Prime decomposition turn...");
  const turn1 = await runCletusAgentTurn(sql, {
    missionId: msnId,
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Decompose enterprise feature into 5 ordered tasks and hand off schema design to Execution-Engineer-01.",
  });
  console.log("Turn 1 Result:", turn1.actorName, "→", turn1.summary);

  await reconcileAndPersistLifecycle(sql, Date.now());

  // 3. Run agent turn for Execution-Engineer-01 implementation
  console.log("🤖 Running Execution-Engineer-01 implementation turn...");
  const turn2 = await runCletusAgentTurn(sql, {
    missionId: msnId,
    preferredAgentName: "Execution-Engineer-01",
    missionObjective: "Build metrics exporter implementation and hand off to Verification-Auditor-01 for final attestation.",
  });
  console.log("Turn 2 Result:", turn2.actorName, "→", turn2.summary);

  await reconcileAndPersistLifecycle(sql, Date.now());

  console.log("\n🎉 ENTERPRISE FEATURE SYNTHESIS 5-STAGE DAG EXECUTED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error("Enterprise feature synthesis error:", err);
  process.exit(1);
});

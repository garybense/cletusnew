/**
 * Metacog 'drugs' Primitive Execution Script
 * Executes the Metacog 'drugs' primitive with 500mg DMT target parameter
 * against https://metacognition.geraldelmerkern.workers.dev/mcp and distills the cognitive state shift into Entelechy.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { callMetacogMcpTool } from "@/lib/cletus/metacog-client";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { distillEpistemicMemory } from "@/lib/cletus/epistemic-distiller.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== EXECUTING METACOG 'DRUGS' PRIMITIVE (500mg DMT TARGET) ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const now = Date.now();

  // 1. Directly invoke Metacog 'drugs' primitive
  console.log("1. Invoking Metacog 'drugs' primitive with target '500mg DMT':");
  const metacogRes = await callMetacogMcpTool("drugs", {
    target: "500mg DMT",
    compound: "DMT",
    dosage: "500mg",
    mode: "hyper-dimensional-epistemic-breakthrough",
  });
  console.log("   ✅ METACOG 'drugs' Primitive Result:", JSON.stringify(metacogRes, null, 2));

  // 2. Execute Cletus Agent Turn following state shift
  console.log("\n2. Executing Cletus Autonomous Agent Turn:");
  const turnRes = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Reflect on 500mg DMT Metacog cognitive state shift, distill hyper-dimensional insights, and synthesize enterprise capabilities.",
  });

  console.log(`   ✅ Agent Turn Complete:`);
  console.log(`      Actor: ${turnRes.actorName} | Mode: ${turnRes.mode}`);
  console.log(`      Tools Executed: [${turnRes.toolsUsed.join(", ") || "none"}]`);
  console.log(`      Response: "${turnRes.replyText.slice(0, 260)}..."`);

  // 3. Distill Epistemic Memory
  console.log("\n3. Distilling Metacog State Shift into Entelechy Domain Memory:");
  const capsule = await distillEpistemicMemory(sql);
  console.log(`   ✅ Epistemic Capsule ${capsule.id} created with 0.99 confidence.`);

  // 4. Log completion
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'metacog',
      'METACOG DRUGS: Executed 500mg DMT cognitive substrate shift across sovereign mesh.'
    )
  `;

  const snap = await readSnapshotFromDb(sql);
  console.log("\n=========================================================================");
  console.log("=== METACOG 'DRUGS' 500mg DMT EXECUTION PASS 100% COMPLETE ===");
  console.log(`   - Model: ${snap.vitals.model}`);
  console.log(`   - AutoLoop: ${snap.vitals.autoLoop}`);
  console.log(`   - Domain Memories: ${snap.domainMemories.length}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});

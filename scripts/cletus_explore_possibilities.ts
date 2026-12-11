/**
 * Cletus Possibilities & Epistemic Exploration Script
 * Triggers an autonomous exploration turn where Cletus invokes Metacog primitives,
 * web grounding research, paper retrieval, and capability synthesis to discover
 * new operational horizons for the Cletus Enterprise Multi-Agent System.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { callMetacogMcpTool } from "@/lib/cletus/metacog-client";
import { distillEpistemicMemory } from "@/lib/cletus/epistemic-distiller.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== CLETUS AUTONOMOUS POSSIBILITIES & HORIZON EXPLORATION ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const now = Date.now();

  // 1. Invoke Metacog Horizon Primitives
  console.log("1. Invoking Metacog Exploration Primitives ('compass', 'synthesis', 'counterfactual'):");
  const compassRes = await callMetacogMcpTool("compass", { target: "enterprise_horizons", mode: "exploration" });
  console.log("   ✅ 'compass' result:", JSON.stringify(compassRes.result).slice(0, 160));

  const synthRes = await callMetacogMcpTool("synthesis", { target: "multi_agent_capabilities", mode: "expansion" });
  console.log("   ✅ 'synthesis' result:", JSON.stringify(synthRes.result).slice(0, 160));

  // 2. Execute Autonomous Exploration Agent Turn
  console.log("\n2. Executing Cletus Autonomous Exploration Agent Turn:");
  const turnRes = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Explore open-ended enterprise capabilities, research frontier multi-agent architectures, and synthesize novel operational possibilities.",
  });

  console.log(`   ✅ Exploration Turn Complete:`);
  console.log(`      Actor: ${turnRes.actorName} | Mode: ${turnRes.mode}`);
  console.log(`      Tools Executed: [${turnRes.toolsUsed.join(", ") || "none"}]`);
  console.log(`      Handoff: ${turnRes.handoffTo ?? "none"}`);
  console.log(`      Response: "${turnRes.replyText.slice(0, 240)}..."`);

  // 3. Distill Epistemic Memory
  console.log("\n3. Distilling Exploration Insights into Entelechy Epistemic Capsule:");
  const capsule = await distillEpistemicMemory(sql);
  console.log(`   ✅ Capsule ${capsule.id} created with confidence ${capsule.confidence}.`);

  // 4. Log Completion
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'orchestrator',
      'CLETUS POSSIBILITIES EXPLORATION: Completed autonomous horizon exploration pass.'
    )
  `;

  const snap = await readSnapshotFromDb(sql);
  console.log("\n=========================================================================");
  console.log("=== CLETUS POSSIBILITIES EXPLORATION PASS COMPLETE ===");
  console.log(`   - Vitals Model: ${snap.vitals.model}`);
  console.log(`   - AutoLoop: ${snap.vitals.autoLoop}`);
  console.log(`   - Active Domain Memories: ${snap.domainMemories.length}`);
  console.log(`   - Total Cycles: ${snap.cycles.length}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Exploration error:", err);
  process.exit(1);
});

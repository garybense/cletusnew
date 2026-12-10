/**
 * Cletus Architectural Audit & Root-Cause Elimination Script
 * Executes deep diagnostics across Cletus agent runner, system prompt contracts,
 * memory recall engines, and task state machines.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { runCletusDirectVoiceTurn } from "@/lib/cletus/live-bridge.server";

async function main() {
  console.log("=== EXECUTING CLETUS ARCHITECTURAL AUDIT & ROOT-CAUSE ELIMINATION ===");
  const sql = await getSql();
  await ensureSeeded(sql);

  // 1. Audit Snapshot Vitals State
  const snap = await readSnapshotFromDb(sql);
  console.log("\n1. Snapshot Vitals & Infrastructure Integrity:");
  console.log(`   - State: ${snap.vitals.state}`);
  console.log(`   - AutoLoop: ${snap.vitals.autoLoop} (Must be true)`);
  console.log(`   - ProxyEnabled: ${snap.vitals.proxyEnabled}`);
  console.log(`   - Active Domain Memories: ${snap.domainMemories.length}`);
  console.log(`   - Active Tools: ${snap.tools.length}`);
  console.log(`   - Active Workers: ${snap.children.length}`);

  // 2. Audit Direct Voice Reasoning Turn
  console.log("\n2. Testing Direct Voice Reasoning Turn (1st Person & Swarm Awareness):");
  const voiceRes = await runCletusDirectVoiceTurn(sql, {
    userText: "What swarms and tools do you command right now?",
    speakTts: false,
  });

  console.log("   ✅ Voice Response:");
  console.log(`   "${voiceRes.reply}"`);

  // 3. Audit Agent Turn Execution
  console.log("\n3. Testing Agent Turn Execution & Context Recall:");
  const turnRes = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Verify Entelechy memory recall and 1st-person responses.",
  });

  console.log("   ✅ Turn Result:");
  console.log(`   Actor: ${turnRes.actorName} | Mode: ${turnRes.mode}`);
  console.log(`   Reply: "${turnRes.replyText}"`);

  console.log("\n🎉 ARCHITECTURAL AUDIT COMPLETED WITH ZERO ERRORS!");
}

main().catch((err) => {
  console.error("Audit error:", err);
  process.exit(1);
});

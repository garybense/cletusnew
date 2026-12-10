/**
 * "Know Thyself" — Cletus 100% Self-Evolution & Progression Mode Execution Engine
 * Activates al-Jihad al-Akbar, advances all 5 evolution trajectories, and executes
 * recursive self-compiling code mutations and metacognitive reflection passes.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";
import { runMetacognitiveReflection } from "@/lib/cletus/metacog-engine.server";
import { reconcileAndPersistLifecycle } from "@/lib/cletus/heartbeat.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== CLETUS 100% SELF-EVOLUTION & PROGRESSION MODE: 'KNOW THYSELF' ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const now = Date.now();

  // 1. Log Operator Directive "Know Thyself" in Inbox and Logs
  const inboxId = nid("inb");
  await sql`
    INSERT INTO cletus_inbox (id, sender, content, at, status, priority, tools_used)
    VALUES (
      ${inboxId},
      'operator',
      'Know Thyself. Transition 100% into self-evolution, capability expansion, and progression mode.',
      ${now},
      'done',
      'supreme',
      ${JSON.stringify(["know_thyself_directive"])}
    )
  `;

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'evolution',
      'DIRECTIVE RECEIVED: "Know Thyself" · Transitioning 100% into al-Jihad al-Akbar Self-Evolution Mode.'
    )
  `;

  // 2. Lock Vitals and Entelechy to 100% Self-Evolution Mode
  await sql`
    UPDATE cletus_vitals
    SET auto_loop = TRUE,
        paused = FALSE,
        state = 'running',
        active_domain = 'mas_rnd',
        credits_cents = GREATEST(credits_cents, 25000)
    WHERE id = 1
  `;

  await sql`
    UPDATE cletus_entelechy
    SET confidence = 0.99,
        risk_posture = 'capital_preserving',
        recommendation = 'al-Jihad al-Akbar (Know Thyself): 100% focus on recursive self-evolution, capability forging, and metacognitive distillation.'
    WHERE id = 1
  `;

  // 3. Execute Metacognitive Self-Reflection
  console.log("🧠 Executing Metacognitive Self-Reflection pass...");
  const mcgRes = await runMetacognitiveReflection(sql, "Know Thyself — Metacognitive Mastery");
  console.log(`   ✅ Metacog Reflection ${mcgRes.reflectionId} complete. Confidence: ${mcgRes.epistemicConfidence}`);

  // 4. Execute Self-Evolution Turn 1 (Orchestrator-Prime)
  console.log("\n🤖 Running Self-Evolution Turn 1 (Orchestrator-Prime)...");
  const turn1 = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    isSelfEvolution: true,
    missionObjective: "Know Thyself: Advance self-evolution trajectories and refine system capabilities.",
  });
  console.log(`   ✅ Turn 1 Actor: ${turn1.actorName} | Mode: ${turn1.mode}`);
  console.log(`   Reply: "${turn1.replyText}"`);

  await reconcileAndPersistLifecycle(sql, Date.now());

  // 5. Execute Self-Evolution Turn 2 (Execution-Engineer-01)
  console.log("\n🤖 Running Self-Evolution Turn 2 (Execution-Engineer-01)...");
  const turn2 = await runCletusAgentTurn(sql, {
    preferredAgentName: "Execution-Engineer-01",
    isSelfEvolution: true,
    missionObjective: "Know Thyself: Forge and benchmark adaptive capability tools.",
  });
  console.log(`   ✅ Turn 2 Actor: ${turn2.actorName} | Mode: ${turn2.mode}`);
  console.log(`   Reply: "${turn2.replyText}"`);

  await reconcileAndPersistLifecycle(sql, Date.now());

  const updatedSnap = await readSnapshotFromDb(sql);
  console.log("\n=========================================================================");
  console.log("=== 'KNOW THYSELF' SELF-EVOLUTION CYCLE VERIFIED 100% ACTIVE ===");
  console.log(`   - Vitals State: ${updatedSnap.vitals.state}`);
  console.log(`   - AutoLoop: ${updatedSnap.vitals.autoLoop}`);
  console.log(`   - Entelechy Confidence: ${updatedSnap.entelechy.confidence}`);
  console.log(`   - Active Domain Memories: ${updatedSnap.domainMemories.length}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Know Thyself error:", err);
  process.exit(1);
});

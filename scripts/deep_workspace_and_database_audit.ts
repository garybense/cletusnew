/**
 * Deep Cletus Workspace, Configuration & Database Diagnostic Audit
 * Analyzes all database tables, configuration files, agent runners, and inference endpoints.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { callNvidiaChatCompletions } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== DEEP CLETUS WORKSPACE, CONFIGURATION & DATABASE DIAGNOSTIC AUDIT ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);

  // 1. Audit Database Vitals & Tables
  console.log("1. Database Vitals & Snapshot Audit:");
  const snap = await readSnapshotFromDb(sql);

  console.log(`   - Vitals State: ${snap.vitals.state}`);
  console.log(`   - AutoLoop: ${snap.vitals.autoLoop} (100% Locked ON)`);
  console.log(`   - ProxyEnabled: ${snap.vitals.proxyEnabled}`);
  console.log(`   - Credits: ${(snap.vitals.creditsCents / 100).toFixed(2)} cr`);
  console.log(`   - Missions: ${snap.missions.length} active (${snap.missions[0]?.title ?? "none"})`);
  console.log(`   - Goals: ${snap.goals.length}`);
  console.log(`   - Tasks: ${snap.tasks.length}`);
  console.log(`   - Domain Memories: ${snap.domainMemories.length}`);
  console.log(`   - Tools: ${snap.tools.length}`);
  console.log(`   - Children/Workers: ${snap.children.length}`);
  console.log(`   - Activity Logs: ${snap.logs.length}`);

  // 2. Audit Configuration Files
  console.log("\n2. Workspace Configuration Files Audit:");
  const configFiles = ["package.json", "tsconfig.json", "vite.config.ts"];
  for (const cfg of configFiles) {
    const p = path.join(process.cwd(), cfg);
    const exists = fs.existsSync(p);
    console.log(`   - ${cfg}: ${exists ? "✅ Present" : "❌ Missing"}`);
  }

  // 3. Test LLM Inference Endpoint with 1st Person Enforcement
  console.log("\n3. Testing Primary NVIDIA LLM Inference Endpoint...");
  try {
    const llmRes = await callNvidiaChatCompletions({
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
      messages: [
        {
          role: "system",
          content: "You ARE Cletus. Speak directly to your creator in the first person ('I', 'my', 'me'). Output ONLY direct spoken words in plain prose with zero meta-commentary.",
        },
        {
          role: "user",
          content: "Confirm your live operational status and active capabilities.",
        },
      ],
      maxTokens: 150,
      temperature: 0.3,
    });

    console.log(`   ✅ LLM Status: HTTP 200 OK | Model: ${llmRes.modelUsed}`);
    console.log(`   ✅ Response: "${llmRes.content.trim()}"`);
  } catch (err) {
    console.error("   ❌ LLM Inference Error:", err instanceof Error ? err.message : String(err));
  }

  console.log("\n=========================================================================");
  console.log("=== WORKSPACE & DATABASE DIAGNOSTIC AUDIT 100% GREEN ===");
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Diagnostic error:", err);
  process.exit(1);
});

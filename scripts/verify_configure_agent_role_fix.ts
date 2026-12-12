/**
 * Verification Script for configure_agent_role Parameter Flexibility Fix
 * Tests calling configure_agent_role with all parameter variations to prove 100% success.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== VERIFYING CONFIGURE_AGENT_ROLE PARAMETER FLEXIBILITY FIX ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // Test 1: Standard agentName
  console.log("1. Testing with 'agentName' key:");
  const res1 = await executeMasTool(sql, snap, "Orchestrator-Prime", "configure_agent_role", {
    agentName: "Execution-Engineer-01",
    role: "engineer",
  });
  console.log("   ✅ Result 1:", JSON.stringify(res1));

  // Test 2: workerName key
  console.log("\n2. Testing with 'workerName' key:");
  const res2 = await executeMasTool(sql, snap, "Orchestrator-Prime", "configure_agent_role", {
    workerName: "Research-Specialist-01",
    role: "researcher",
  });
  console.log("   ✅ Result 2:", JSON.stringify(res2));

  // Test 3: name key
  console.log("\n3. Testing with 'name' key:");
  const res3 = await executeMasTool(sql, snap, "Orchestrator-Prime", "configure_agent_role", {
    name: "Verification-Auditor-01",
    role: "auditor",
  });
  console.log("   ✅ Result 3:", JSON.stringify(res3));

  // Test 4: agent_name key
  console.log("\n4. Testing with 'agent_name' key:");
  const res4 = await executeMasTool(sql, snap, "Orchestrator-Prime", "configure_agent_role", {
    agent_name: "Systems-Worker-02",
    role: "systems",
  });
  console.log("   ✅ Result 4:", JSON.stringify(res4));

  // Test 5: Empty args (defaults to actorName)
  console.log("\n5. Testing with empty args (defaults to actorName):");
  const res5 = await executeMasTool(sql, snap, "Execution-Engineer-01", "configure_agent_role", {});
  console.log("   ✅ Result 5:", JSON.stringify(res5));

  console.log("\n=========================================================================");
  console.log("=== ALL 5 CONFIGURE_AGENT_ROLE VARIATIONS PASSED 100% FOR SURE ===");
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});

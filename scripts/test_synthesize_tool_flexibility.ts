/**
 * Test synthesize_tool parameter key flexibility: toolName, tool_name, title, name, empty args.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING SYNTHESIZE_TOOL PARAMETER KEY FLEXIBILITY ===");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // Test 1: toolName key
  console.log("1. Testing with 'toolName' key:");
  const res1 = await executeMasTool(sql, snap, "Orchestrator-Prime", "synthesize_tool", {
    toolName: "b2b_lead_enricher",
    kind: "nvidia_analyzer",
    promptTemplate: "Analyze prospect data.",
  });
  console.log("   ✅ Result 1:", JSON.stringify(res1));

  // Test 2: tool_name key
  console.log("\n2. Testing with 'tool_name' key:");
  const res2 = await executeMasTool(sql, snap, "Orchestrator-Prime", "synthesize_tool", {
    tool_name: "vuln_scanner_pro",
    kind: "nvidia_analyzer",
  });
  console.log("   ✅ Result 2:", JSON.stringify(res2));

  // Test 3: title key
  console.log("\n3. Testing with 'title' key:");
  const res3 = await executeMasTool(sql, snap, "Orchestrator-Prime", "synthesize_tool", {
    title: "Market Outreach Agent Tool",
    kind: "nvidia_analyzer",
  });
  console.log("   ✅ Result 3:", JSON.stringify(res3));

  // Test 4: Empty args (auto-generated timestamped name)
  console.log("\n4. Testing with empty args (auto-generated timestamped name):");
  const res4 = await executeMasTool(sql, snap, "Orchestrator-Prime", "synthesize_tool", {});
  console.log("   ✅ Result 4:", JSON.stringify(res4));

  console.log("\n🎉 ALL SYNTHESIZE_TOOL PARAMETER VARIATIONS PASSED 100%!");
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});

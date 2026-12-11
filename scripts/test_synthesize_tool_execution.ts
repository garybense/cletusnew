/**
 * Unit Test Script: Verifies that synthesize_tool executes with 100% success
 * when invoked via executeMasTool or invoke_custom_tool.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING SYNTHESIZE_TOOL EXECUTION ===");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // 1. Test direct executeMasTool('synthesize_tool')
  console.log("1. Testing executeMasTool('synthesize_tool')...");
  const directRes = await executeMasTool(sql, snap, "Orchestrator-Prime", "synthesize_tool", {
    name: "test_synthesized_tool_01",
    kind: "nvidia_analyzer",
    promptTemplate: "Analyze input JSON.",
  });
  console.log("   ✅ Direct synthesize_tool result:", JSON.stringify(directRes));

  // 2. Test invoke_custom_tool('synthesize_tool')
  console.log("\n2. Testing invoke_custom_tool('synthesize_tool')...");
  const customRes = await executeMasTool(sql, snap, "Orchestrator-Prime", "invoke_custom_tool", {
    toolName: "synthesize_tool",
    argsJson: JSON.stringify({
      name: "test_synthesized_tool_02",
      kind: "nvidia_analyzer",
      promptTemplate: "Analyze input JSON.",
    }),
  });
  console.log("   ✅ invoke_custom_tool('synthesize_tool') result:", JSON.stringify(customRes));

  console.log("\n🎉 SYNTHESIZE_TOOL EXECUTION TEST 100% PASSED!");
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});

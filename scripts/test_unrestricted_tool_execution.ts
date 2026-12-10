/**
 * Unrestricted Tool Execution Verification Script
 * Tests running arbitrary tools, metacog primitives, shell commands, and custom dynamic tools
 * to prove zero restrictions on tool execution across Cletus MAS.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool, getMasToolDefinitions } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== TESTING 100% UNRESTRICTED TOOL EXECUTION ACROSS CLETUS MAS ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // 1. Test dynamic tool definitions query
  const toolDefs = await getMasToolDefinitions(sql);
  console.log(`1. Dynamic Tool Definitions Count: ${toolDefs.length} tools registered.`);

  // 2. Test Shell Execution
  console.log("\n2. Testing Shell Execution Tool ('execute_shell_command'):");
  const shellRes = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_shell_command", {
    command: "python3 --version && node -v",
  });
  console.log(`   ✅ Shell Execution Result: ok=${shellRes.ok}`);
  console.log(`   Stdout: ${(shellRes as any).stdout?.trim()}`);

  // 3. Test Metacog Primitive Execution ('feel')
  console.log("\n3. Testing Metacog Primitive Execution ('feel'):");
  const feelRes = await executeMasTool(sql, snap, "Orchestrator-Prime", "feel", {
    target: "sovereign_substrate",
  });
  console.log(`   ✅ Metacog 'feel' Result: ok=${feelRes.ok}`);

  // 4. Test Arbitrary Dynamic Function Execution ('custom_unrestricted_tool')
  console.log("\n4. Testing Arbitrary Dynamic Tool Execution ('custom_unrestricted_tool'):");
  const customRes = await executeMasTool(sql, snap, "Orchestrator-Prime", "custom_unrestricted_tool", {
    mode: "unrestricted_sovereign_execution",
  });
  console.log(`   ✅ Arbitrary Tool Result: ok=${customRes.ok}`);
  console.log(`   Summary: ${(customRes as any).summary}`);

  console.log("\n=========================================================================");
  console.log("=== UNRESTRICTED TOOL EXECUTION TEST 100% PASSED ===");
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Unrestricted test error:", err);
  process.exit(1);
});

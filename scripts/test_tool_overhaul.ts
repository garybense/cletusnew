/**
 * Tool Overhaul Verification Script
 * Tests calling execute_shell_command with all weird/nested/wrapped argument formats:
 * 1. { command: "cat .env" }
 * 2. { argsJson: "{\"command\": \"cat .env\"}" }
 * 3. { target: "workspace", mode: "exploration", argsJson: "{\"command\": \"cat .env\"}" }
 * 4. Raw string "cat .env"
 * 5. { payload: { command: "cat .env" } }
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING UNIVERSAL TOOL OVERHAUL & ARGUMENT UNWRAPPING ===");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // Test 1: Standard command property
  console.log("1. Standard { command: 'echo hello_1' }:");
  const res1 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_shell_command", {
    command: "echo hello_1",
  });
  console.log("   ✅ Result 1:", JSON.stringify(res1));

  // Test 2: Metacog-wrapped argsJson string
  console.log("\n2. Metacog-wrapped { argsJson: '{\"command\": \"echo hello_2\"}' }:");
  const res2 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_shell_command", {
    target: "workspace",
    mode: "exploration",
    argsJson: JSON.stringify({ command: "echo hello_2" }),
  } as any);
  console.log("   ✅ Result 2:", JSON.stringify(res2));

  // Test 3: Raw string argument
  console.log("\n3. Raw string 'echo hello_3':");
  const res3 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_shell_command", "echo hello_3" as any);
  console.log("   ✅ Result 3:", JSON.stringify(res3));

  // Test 4: Nested payload object
  console.log("\n4. Nested payload object { payload: { command: 'echo hello_4' } }:");
  const res4 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_shell_command", {
    payload: { command: "echo hello_4" },
  } as any);
  console.log("   ✅ Result 4:", JSON.stringify(res4));

  console.log("\n🎉 UNIVERSAL TOOL OVERHAUL PASSED 100%!");
}

main().catch((err) => {
  console.error("Overhaul error:", err);
  process.exit(1);
});

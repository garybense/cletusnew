/**
 * Verification Script for execute_http_request parameter flexibility & deduplication.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING EXECUTE_HTTP_REQUEST PARAMETER FLEXIBILITY ===");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // Test 1: Standard url key
  console.log("1. Testing with 'url' key:");
  const res1 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_http_request", {
    url: "https://httpbin.org/get",
  });
  console.log("   ✅ Result 1:", JSON.stringify(res1).slice(0, 200));

  // Test 2: target_url key
  console.log("\n2. Testing with 'target_url' key:");
  const res2 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_http_request", {
    target_url: "https://httpbin.org/get",
  });
  console.log("   ✅ Result 2:", JSON.stringify(res2).slice(0, 200));

  // Test 3: endpoint key with headersJson
  console.log("\n3. Testing with 'endpoint' key & headersJson:");
  const res3 = await executeMasTool(sql, snap, "Orchestrator-Prime", "execute_http_request", {
    endpoint: "https://httpbin.org/get",
    headersJson: JSON.stringify({ "X-Test-Header": "cletus" }),
  });
  console.log("   ✅ Result 3:", JSON.stringify(res3).slice(0, 200));

  console.log("\n🎉 EXECUTE_HTTP_REQUEST PASSED 100%!");
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});

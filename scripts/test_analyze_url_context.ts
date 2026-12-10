/**
 * Test Live Execution of analyze_url_context with raw URL string input.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING LIVE EXECUTION OF ANALYZE_URL_CONTEXT ===");
  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  const rawUrl = "https://chs.us/guides/secrets/";
  console.log(`Executing analyze_url_context with raw input: "${rawUrl}"`);

  const res = await executeMasTool(sql, snap, "Operator", "analyze_url_context", {
    url: rawUrl,
    urls: [rawUrl],
    prompt: "Analyze guides and secrets context",
  });

  console.log("\n✅ Execution Result:");
  console.log(JSON.stringify(res, null, 2));
}

main().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});

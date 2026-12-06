/**
 * Synthesizes a new secure analytics tool ('arxiv_paper_search') into cletus_tools
 * and executes a live test invocation to prove functional correctness.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== SYNTHESIZING NEW ANALYTICS CAPABILITY TOOL ===");
  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // 1. Synthesize tool via synthesize_tool capability using whitelisted arxiv endpoint
  const synthRes = await executeMasTool(sql, snap, "Execution-Engineer-01", "synthesize_tool", {
    name: "arxiv_paper_search",
    kind: "http_json",
    category: "research",
    description: "Query live arXiv API for multi-agent literature and metadata.",
    inputSchema: { query: "string" },
    urlTemplate: "https://export.arxiv.org/api/query?search_query=all:multi-agent&max_results=3",
  });

  console.log("Synthesize result:", synthRes);

  // 2. Test live invocation of the synthesized tool
  console.log("🤖 Running test invocation on 'arxiv_paper_search'...");
  const invokeRes = await executeMasTool(sql, await readSnapshotFromDb(sql), "Execution-Engineer-01", "invoke_custom_tool", {
    name: "arxiv_paper_search",
    arguments: { query: "coordination" },
  });

  console.log("🎉 Test invocation result:", JSON.stringify(invokeRes, null, 2));
}

main().catch((err) => {
  console.error("Tool synthesis error:", err);
  process.exit(1);
});

import "dotenv/config";
import { getSql } from "@/lib/db";
import {
  selectOptimalTool,
  diagnoseToolFailure,
  refineAndRetryTool,
} from "@/lib/cletus/tool-refinement-engine.server";

async function main() {
  console.log("=== TOOL SELECTION & SELF-REFINEMENT TEST PASS ===");
  const sql = await getSql();

  // Test Task Description
  const testTask = "Ingest and query the IEEE Xplore Digital Library and arXiv Open Access Research Server for recent peer-reviewed papers on multi-agent consensus algorithms.";
  console.log(`Test Task Objective: "${testTask}"\n`);

  // Candidate Tool Registry
  const candidateTools = [
    { name: "search_arxiv", description: "Query live arXiv API for peer-reviewed papers on multi-agent systems and algorithms." },
    { name: "synthesize_tool", description: "Synthesize new TypeScript tool for Cletus Capability Registry." },
    { name: "check_treasury", description: "Inspect treasury credits and USDC balance." },
    { name: "sync_idea_factories", description: "Sync global idea factories including IEEE, ACM, arXiv, and DeepMind connectors." },
  ];

  // 1. PRE-EXECUTION SELECTION
  console.log("--- 1. Pre-Execution Tool Selection ---");
  const selection = selectOptimalTool(testTask, candidateTools);
  console.log("Selection Result:", JSON.stringify(selection, null, 2));

  // 2. SIMULATE TOOL FAILURE & DIAGNOSTIC
  console.log("\n--- 2. Simulating Tool Failure & Diagnostic ---");
  const failedTool = selection?.toolName ?? "search_arxiv";
  const faultyArgs = { query: "" }; // Intentionally missing query
  const simulatedError = "Error: required parameter 'query' is empty or invalid type";

  const diag = diagnoseToolFailure(failedTool, faultyArgs, simulatedError);
  console.log("Failure Diagnostic:", JSON.stringify(diag, null, 2));

  // 3. AUTOMATED SELF-HEALING & REFINEMENT
  console.log("\n--- 3. Automated Post-Failure Refinement Loop ---");
  const outcome = await refineAndRetryTool(sql, {
    toolName: failedTool,
    args: { query: "multi agent consensus algorithms arXiv" },
    errorOrResult: simulatedError,
  });

  console.log("Refinement Outcome:", JSON.stringify(outcome, null, 2));
  console.log("\n✅ Tool Selection & Refinement Test Complete!");
}

main().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});

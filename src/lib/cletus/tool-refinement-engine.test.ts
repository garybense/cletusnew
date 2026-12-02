import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import {
  selectOptimalTool,
  diagnoseToolFailure,
  refineAndRetryTool,
} from "./tool-refinement-engine.server";

describe("Tool Refinement Engine Server Module", () => {
  it("selectOptimalTool selects the most appropriate tool based on semantic task capability matching", () => {
    const tools = [
      { name: "search_arxiv", description: "Search arXiv research papers" },
      { name: "synthesize_tool", description: "Synthesize new TypeScript tool" },
      { name: "check_treasury", description: "Inspect treasury credits and USDC balance" },
    ];

    const sel1 = selectOptimalTool("Research arXiv papers on multi-agent systems", tools);
    assert.ok(sel1);
    assert.equal(sel1.toolName, "search_arxiv");
    assert.ok(sel1.confidenceScore > 0.5);

    const sel2 = selectOptimalTool("Check current treasury credits and balance", tools);
    assert.ok(sel2);
    assert.equal(sel2.toolName, "check_treasury");
  });

  it("diagnoseToolFailure categorizes errors into actionable failure types", () => {
    const diag1 = diagnoseToolFailure("search_arxiv", {}, "Error: 429 Too Many Requests rate limited");
    assert.equal(diag1.category, "rate_limited");
    assert.ok(diag1.suggestedAction.includes("proxy"));

    const diag2 = diagnoseToolFailure("create_task", {}, "TypeError: title is required and invalid");
    assert.equal(diag2.category, "invalid_arguments");
    assert.ok(diag2.suggestedAction.includes("Sanitize"));
  });

  it("refineAndRetryTool generates refined parameters and logs the refinement pass", async () => {
    const sql = await getSql();
    const outcome = await refineAndRetryTool(sql, {
      toolName: "search_arxiv",
      args: { query: "multi agent systems arXiv" },
      errorOrResult: "Error: empty payload returned zero results",
    });

    assert.equal(outcome.retryReady, true);
    assert.equal(outcome.toolName, "search_arxiv");
    assert.equal(outcome.category, "insufficient_output");
    assert.ok(outcome.explanation.includes("ToolRefinementEngine"));
  });
});

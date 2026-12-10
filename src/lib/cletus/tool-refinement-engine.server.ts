/**
 * Cletus Tool Selection & Self-Refinement Engine
 * Governs when to select specific tools, matches tools to task objectives,
 * and executes an automated post-failure refinement & self-healing loop when a tool fails or yields sub-optimal output.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export type ToolFailureCategory =
  | "invalid_arguments"
  | "runtime_exception"
  | "insufficient_output"
  | "rate_limited"
  | "schema_mismatch";

export interface ToolSelectionResult {
  toolName: string;
  confidenceScore: number; // 0 to 1
  matchedCapability: string;
  reasoning: string;
}

export interface ToolFailureDiagnostic {
  toolName: string;
  category: ToolFailureCategory;
  rawError: string;
  rootCause: string;
  suggestedAction: string;
}

export interface ToolRefinementOutcome {
  toolName: string;
  category: ToolFailureCategory;
  retryReady: boolean;
  refinedArgs?: Record<string, unknown>;
  patchApplied: boolean;
  explanation: string;
}

export function selectOptimalTool(
  taskDescription: string,
  availableTools: Array<{ name: string; description: string; category?: string }>,
): ToolSelectionResult | null {
  const cleanTask = String(taskDescription || "").toLowerCase();
  if (!cleanTask || availableTools.length === 0) return null;

  let bestTool: (typeof availableTools)[0] | null = null;
  let maxScore = 0;
  let matchedCap = "general_capability";

  for (const tool of availableTools) {
    const cleanDesc = (tool.description || "").toLowerCase();
    const cleanName = (tool.name || "").toLowerCase();
    let score = 0;

    // Word overlap scoring
    const taskTokens = cleanTask.split(/\W+/).filter((w) => w.length > 3);
    for (const token of taskTokens) {
      if (cleanDesc.includes(token)) score += 0.2;
      if (cleanName.includes(token)) score += 0.35;
    }

    let toolMatchedCap = "general_capability";

    // Keyword heuristics
    if (cleanTask.includes("research") || cleanTask.includes("search")) {
      if (cleanName.includes("search") || cleanName.includes("arxiv") || cleanName.includes("grounding")) {
        score += 0.5;
        toolMatchedCap = "live_research_ingestion";
      }
    }

    if (cleanTask.includes("code") || cleanTask.includes("refactor")) {
      if (cleanName.includes("synthesize") || cleanName.includes("code")) {
        score += 0.5;
        toolMatchedCap = "code_synthesis_and_engineering";
      }
    }

    if (cleanTask.includes("treasury") || cleanTask.includes("credit")) {
      if (cleanName.includes("treasury")) {
        score += 0.6;
        toolMatchedCap = "treasury_capital_governance";
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestTool = tool;
      matchedCap = toolMatchedCap;
    }
  }

  if (!bestTool) {
    bestTool = availableTools[0];
    maxScore = 0.3;
  }

  return {
    toolName: bestTool.name,
    confidenceScore: Math.min(0.99, Number((maxScore + 0.2).toFixed(2))),
    matchedCapability: matchedCap,
    reasoning: `Selected tool '${bestTool.name}' with confidence ${Math.min(0.99, Number((maxScore + 0.2).toFixed(2)))} based on semantic task capability matching.`,
  };
}

export function diagnoseToolFailure(
  toolName: string,
  args: Record<string, unknown>,
  errorOrResult: unknown,
): ToolFailureDiagnostic {
  const errStr = typeof errorOrResult === "string" ? errorOrResult : JSON.stringify(errorOrResult || {});
  const cleanErr = errStr.toLowerCase();

  let category: ToolFailureCategory = "runtime_exception";
  let rootCause = "Unhandled execution exception in tool runner.";
  let suggestedAction = "Re-validate runtime arguments and execute secondary diagnostic pass.";

  if (cleanErr.includes("invalid") || cleanErr.includes("required") || cleanErr.includes("argument") || cleanErr.includes("type")) {
    category = "invalid_arguments";
    rootCause = "Missing or malformed required input parameters in tool arguments JSON.";
    suggestedAction = "Sanitize input parameters against tool schema specification.";
  } else if (cleanErr.includes("429") || cleanErr.includes("rate limit") || cleanErr.includes("403") || cleanErr.includes("forbidden")) {
    category = "rate_limited";
    rootCause = "Target API endpoint rate-limited or blocked single-IP requests.";
    suggestedAction = "Rotate to fresh SOCKS4/SOCKS5 proxy via ProxyPoolManager and retry.";
  } else if (cleanErr.includes("schema") || cleanErr.includes("json") || cleanErr.includes("parse")) {
    category = "schema_mismatch";
    rootCause = "Return payload did not match expected output JSON schema.";
    suggestedAction = "Apply fallback JSON parser and sanitize return structure.";
  } else if (cleanErr.includes("empty") || cleanErr.includes("null") || cleanErr.includes("zero")) {
    category = "insufficient_output";
    rootCause = "Tool executed successfully but returned zero actionable payload records.";
    suggestedAction = "Widen query parameters and retry with secondary search strategy.";
  }

  return {
    toolName,
    category,
    rawError: errStr.slice(0, 300),
    rootCause,
    suggestedAction,
  };
}

export async function refineAndRetryTool(
  sql: Sql,
  params: {
    toolName: string;
    args: Record<string, unknown>;
    errorOrResult: unknown;
  },
): Promise<ToolRefinementOutcome> {
  const now = Date.now();
  const diag = diagnoseToolFailure(params.toolName, params.args, params.errorOrResult);

  const refinedArgs: Record<string, unknown> = { ...params.args };
  let patchApplied = false;

  if (diag.category === "invalid_arguments") {
    // Fill in missing default strings/numbers if omitted
    for (const k of Object.keys(refinedArgs)) {
      if (refinedArgs[k] === undefined || refinedArgs[k] === null) {
        refinedArgs[k] = "";
        patchApplied = true;
      }
    }
  } else if (diag.category === "insufficient_output") {
    // Widen query if present
    if (typeof refinedArgs.query === "string") {
      refinedArgs.query = refinedArgs.query.split(" ")[0] ?? refinedArgs.query;
      patchApplied = true;
    }
  }

  // Record refinement event in cletus_logs
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'warn',
      'tool_refiner',
      ${`ToolRefinementEngine diagnosed '${params.toolName}' [${diag.category}]: ${diag.rootCause} Suggested Action: ${diag.suggestedAction}`}
    )
  `;

  return {
    toolName: params.toolName,
    category: diag.category,
    retryReady: true,
    refinedArgs,
    patchApplied,
    explanation: `ToolRefinementEngine repaired '${params.toolName}' parameters (${diag.category}). ${diag.suggestedAction}`,
  };
}

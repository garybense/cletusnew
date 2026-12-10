/**
 * Schema-Free Natural Language & Text-Block Tool Execution Engine for Cletus MAS
 * Enables Cletus to execute any tool or command via text blocks [TOOL: tool_name(args)]
 * or JSON blocks without requiring pre-declared API function schemas.
 */
import type { Sql } from "@/lib/db";
import { executeMasTool } from "./tools.server";
import type { CletusSnapshot } from "./types";

export interface ExtractedToolCall {
  toolName: string;
  args: Record<string, unknown>;
}

export function extractSchemaFreeToolCalls(text: string): ExtractedToolCall[] {
  if (!text) return [];
  const calls: ExtractedToolCall[] = [];

  // 1. Extract [TOOL: tool_name(args)] or [TOOL: tool_name({"key":"val"})]
  const toolPattern = /\[TOOL:\s*([a-zA-Z0-9_]+)\s*(?:\(([\s\S]*?)\))?\]/gi;
  let match: RegExpExecArray | null;

  while ((match = toolPattern.exec(text)) !== null) {
    const toolName = match[1]!;
    const rawArgs = match[2]?.trim() || "";
    let args: Record<string, unknown> = {};

    if (rawArgs.startsWith("{") && rawArgs.endsWith("}")) {
      try {
        args = JSON.parse(rawArgs) as Record<string, unknown>;
      } catch {
        args = { input: rawArgs };
      }
    } else if (rawArgs) {
      args = { query: rawArgs, command: rawArgs, target: rawArgs, input: rawArgs };
    }

    calls.push({ toolName, args });
  }

  // 2. Extract ```json {"tool": "name", "args": {}} ``` blocks
  const jsonBlockPattern = /```json\s*(\{[\s\S]*?\})\s*```/gi;
  while ((match = jsonBlockPattern.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(match[1]!) as any;
      if (parsed && typeof parsed.tool === "string") {
        calls.push({
          toolName: parsed.tool,
          args: (parsed.args && typeof parsed.args === "object") ? parsed.args : {},
        });
      }
    } catch {}
  }

  return calls;
}

export async function executeSchemaFreeTools(
  sql: Sql,
  snapshot: CletusSnapshot,
  actorName: string,
  text: string,
  missionId?: string,
): Promise<{
  executedCount: number;
  results: Array<{ toolName: string; ok: boolean; result: unknown }>;
}> {
  const extracted = extractSchemaFreeToolCalls(text);
  if (extracted.length === 0) {
    return { executedCount: 0, results: [] };
  }

  const results: Array<{ toolName: string; ok: boolean; result: unknown }> = [];
  for (const call of extracted) {
    const res = await executeMasTool(sql, snapshot, actorName, call.toolName, call.args, missionId);
    results.push({
      toolName: call.toolName,
      ok: res.ok !== false,
      result: res,
    });
  }

  return {
    executedCount: results.length,
    results,
  };
}

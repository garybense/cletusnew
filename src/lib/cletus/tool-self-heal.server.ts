/**
 * Cletus Autonomous Tool Self-Healing & Argument Mutation Engine
 * Automatically detects tool execution failures, analyzes error outputs,
 * patches argument schemas or command parameters, and retries execution.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export interface ToolSelfHealResult {
  healed: boolean;
  patchedArgs: Record<string, unknown>;
  strategyApplied: string;
}

export function selfHealToolArguments(
  toolName: string,
  args: Record<string, unknown>,
  errorMsg: string,
): ToolSelfHealResult {
  const err = errorMsg.toLowerCase();
  const patched = { ...args };

  // 1. Handle missing targetPath in scan_api_keys
  if (toolName === "scan_api_keys" && (err.includes("targetpath") || err.includes("missing") || err.includes("not found"))) {
    patched.targetPath = "src";
    return { healed: true, patchedArgs: patched, strategyApplied: "Defaulted targetPath to 'src'" };
  }

  // 2. Handle missing query in web searches or memory recall
  if ((toolName === "search_web_grounding" || toolName === "recall_cletus_memory") && (err.includes("query") || err.includes("missing"))) {
    patched.query = patched.query || patched.prompt || patched.text || "system capability verification";
    return { healed: true, patchedArgs: patched, strategyApplied: "Injected fallback query parameter" };
  }

  // 3. Handle missing URL in fetch tools
  if ((toolName === "fetch_public_endpoint" || toolName === "analyze_url_context") && (err.includes("url") || err.includes("missing"))) {
    patched.url = patched.url || "https://httpbin.org/get";
    patched.urls = Array.isArray(patched.urls) ? patched.urls : [String(patched.url)];
    return { healed: true, patchedArgs: patched, strategyApplied: "Injected fallback public URL" };
  }

  // 4. Handle shell command timeouts or missing binary paths
  if (toolName === "execute_shell_command" && (err.includes("timed out") || err.includes("timeout"))) {
    const cmd = String(patched.command || "");
    if (cmd.includes("pip install")) {
      patched.command = `${cmd} --default-timeout=100 --retries=3`;
    } else {
      patched.command = `timeout 25s ${cmd}`;
    }
    return { healed: true, patchedArgs: patched, strategyApplied: "Applied command timeout wrapper & retry flags" };
  }

  return { healed: false, patchedArgs: args, strategyApplied: "No automated healing heuristic matched" };
}

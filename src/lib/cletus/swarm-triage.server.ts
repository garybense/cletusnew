/**
 * Cletus Orchestrator Swarm Triage & Multi-Turn Estimation Engine
 * Implements Orchestrator-Prime's core duty: determining when to dispatch tasks
 * to 12-Model Swarms vs specialist agents, detecting multi-turn requirements, and estimating turn budgets.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export interface SwarmTriageResult {
  taskTitle: string;
  complexityScore: number; // 1-100
  useSwarm: boolean;
  swarmType?: "legion_12_model_swarm" | "callrail_pii_swarm" | "single_specialist";
  isMultiTurn: boolean;
  estimatedTurns: number; // 1 to 12 turns
  turnPlan: string[];
  recommendedAssignee: string;
  reasoning: string;
}

export function evaluateSwarmAndMultiTurnTriage(
  taskTitle: string,
  taskDetail?: string,
): SwarmTriageResult {
  const text = `${taskTitle} ${taskDetail || ""}`.toLowerCase();

  let complexity = 25; // baseline complexity

  // Keywords that increase complexity
  if (text.includes("audit") || text.includes("security") || text.includes("scan")) complexity += 25;
  if (text.includes("pipeline") || text.includes("p2p") || text.includes("swarm")) complexity += 30;
  if (text.includes("refactor") || text.includes("synthesis") || text.includes("full")) complexity += 20;
  if (text.includes("telephony") || text.includes("voice") || text.includes("callrail")) complexity += 20;
  if (text.includes("multi-agent") || text.includes("orchestrat")) complexity += 15;

  complexity = Math.min(99, Math.max(10, complexity));

  const useSwarm = complexity > 45 || text.includes("swarm") || text.includes("callrail") || text.includes("full codebase");
  const swarmType = text.includes("callrail")
    ? "callrail_pii_swarm"
    : useSwarm
      ? "legion_12_model_swarm"
      : "single_specialist";

  const isMultiTurn = complexity > 30 || useSwarm;
  let estimatedTurns = 1;
  if (complexity > 80) estimatedTurns = 8;
  else if (complexity > 60) estimatedTurns = 5;
  else if (complexity > 40) estimatedTurns = 3;
  else if (isMultiTurn) estimatedTurns = 2;

  const turnPlan: string[] = [];
  if (estimatedTurns === 1) {
    turnPlan.push("Turn 1: Direct single-pass execution & verification");
  } else {
    turnPlan.push("Turn 1: Architectural reconnaissance & requirements specification");
    if (estimatedTurns >= 3) turnPlan.push("Turn 2: Schema design, tool synthesis & dependency resolution");
    if (estimatedTurns >= 5) turnPlan.push("Turn 3-4: Multi-agent worker implementation & parallel execution");
    turnPlan.push(`Turn ${estimatedTurns}: Full verification audit & test suite attestation`);
  }

  const recommendedAssignee = useSwarm
    ? "Legion-12-Model-Swarm"
    : complexity > 50
      ? "Execution-Engineer-01"
      : "Research-Specialist-01";

  const reasoning = `Task complexity evaluated at ${complexity}/100 (Threshold 45). ${
    useSwarm ? `High complexity requires ${swarmType} delegation.` : "Assigned to specialist agent."
  } Estimated turn budget: ${estimatedTurns} turns.`;

  return {
    taskTitle,
    complexityScore: complexity,
    useSwarm,
    swarmType,
    isMultiTurn,
    estimatedTurns,
    turnPlan,
    recommendedAssignee,
    reasoning,
  };
}

export async function logSwarmTriageDecision(
  sql: Sql,
  triage: SwarmTriageResult,
): Promise<void> {
  const now = Date.now();
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'orchestrator_triage',
      ${`[ORCHESTRATOR TRIAGE] '${triage.taskTitle.slice(0, 60)}' · Complexity: ${triage.complexityScore}/100 · Swarm: ${triage.useSwarm ? "YES" : "NO"} (${triage.swarmType}) · Estimated Turns: ${triage.estimatedTurns}`}
    )
  `;
}

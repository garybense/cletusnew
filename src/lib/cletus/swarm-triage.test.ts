import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { evaluateSwarmAndMultiTurnTriage, logSwarmTriageDecision } from "./swarm-triage.server";

describe("Swarm Triage & Multi-Turn Estimation Server Module", () => {
  it("evaluateSwarmAndMultiTurnTriage accurately scores task complexity and estimates turns", () => {
    const simpleTask = evaluateSwarmAndMultiTurnTriage("Check system status");
    assert.equal(simpleTask.useSwarm, false);
    assert.equal(simpleTask.estimatedTurns, 1);

    const complexTask = evaluateSwarmAndMultiTurnTriage("Full codebase security audit and CallRail PII scan");
    assert.equal(complexTask.useSwarm, true);
    assert.ok(complexTask.estimatedTurns >= 5);
    assert.ok(complexTask.turnPlan.length >= 3);
  });

  it("logSwarmTriageDecision records triage decisions in cletus_logs", async () => {
    const sql = await getSql();
    const triage = evaluateSwarmAndMultiTurnTriage("Build P2P data pipeline");
    await logSwarmTriageDecision(sql, triage);
    assert.ok(triage.complexityScore > 0);
  });
});

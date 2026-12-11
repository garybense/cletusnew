import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "./seed.server";
import {
  escalateTaskBottleneck,
  resolveHitlEscalation,
  getPendingHitlEscalations,
} from "./hitl.server";

describe("Human-in-the-Loop (HITL) Bottleneck Engine", () => {
  it("escalates a task bottleneck and retrieves pending escalations", async () => {
    const sql = await getSql();
    await ensureSeeded(sql);

    const esc = await escalateTaskBottleneck(sql, {
      taskId: "tsk_test_01",
      missionId: "msn_core_01",
      actorName: "Execution-Engineer-01",
      severity: "high",
      category: "task_stoppage",
      summary: "Stuck waiting for external payment gateway API credentials.",
      blockerDetail: "HTTP 401 Unauthorized returned 3 consecutive times.",
      suggestedActions: ["provide_input", "skip_task"],
    });

    assert.ok(esc.id.startsWith("esc_"));
    assert.equal(esc.status, "pending");

    const pending = await getPendingHitlEscalations(sql);
    assert.ok(pending.some((p) => p.id === esc.id));

    // Resolve escalation
    const res = await resolveHitlEscalation(sql, {
      escalationId: esc.id,
      action: "skip_task",
      note: "Skipped by operator for dry-run testing",
    });

    assert.ok(res.ok);
    const postPending = await getPendingHitlEscalations(sql);
    assert.ok(!postPending.some((p) => p.id === esc.id));
  });
});

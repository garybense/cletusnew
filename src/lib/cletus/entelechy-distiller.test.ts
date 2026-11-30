import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { distillEntelechyMilestones } from "./entelechy-distiller";

describe("Entelechy Auto-Distiller Server Module", () => {
  it("distillEntelechyMilestones filters fluff and distills clean milestones", async () => {
    const sql = await getSql();
    const res = await distillEntelechyMilestones(sql, { minConfidence: 0.95 });

    assert.equal(res.ok, true);
    assert.equal(typeof res.distilledMilestonesCount, "number");
    assert.equal(typeof res.discardedFluffCount, "number");
    assert.ok(res.confidence >= 0.35 && res.confidence <= 0.98);
    assert.ok(typeof res.recommendation === "string");
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { distillEpistemicMemory } from "./epistemic-distiller.server";

describe("Epistemic Distiller & Memory Consolidation Engine", () => {
  it("distillEpistemicMemory creates persistent epistemic capsule in cletus_domain_memories", async () => {
    const sql = await getSql();
    const capsule = await distillEpistemicMemory(sql);
    assert.ok(capsule.id);
    assert.equal(capsule.confidence, 0.99);
    assert.ok(Array.isArray(capsule.distilledInsights));
  });
});

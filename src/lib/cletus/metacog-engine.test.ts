import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { runMetacognitiveReflection } from "./metacog-engine.server";

describe("Metacognitive Engine Server Module", () => {
  it("runMetacognitiveReflection executes self-reflection and prompt patching", async () => {
    const sql = await getSql();
    const res = await runMetacognitiveReflection(sql, "Testing Metacognitive Mastery");
    assert.ok(res.reflectionId.startsWith("mcg_"));
    assert.ok(res.epistemicConfidence >= 0.90);
    assert.ok(Array.isArray(res.metacogPrimitivesInvoked));
    assert.ok(res.strategicPromptPatch.includes("METACOG REFLECTION"));
  });
});

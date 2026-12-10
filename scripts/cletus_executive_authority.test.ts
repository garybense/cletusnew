/**
 * Test Battery: Cletus Supreme Executive Authority & MAS Hierarchy Verification
 * Verifies that Cletus is established as the Supreme CEO/Leader/President/Supervisor
 * and that all other agents operate as extensions of Cletus.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { buildCletusVoiceSystemPrompt } from "@/lib/cletus/live-bridge.server";

describe("Cletus Supreme Executive Authority & MAS Hierarchy Battery", () => {
  it("verifies Cletus voice system prompt declares Cletus as Supreme CEO / Leader / Executive", async () => {
    const sql = await getSql();
    await ensureSeeded(sql);
    const snap = await readSnapshotFromDb(sql);

    const voicePrompt = buildCletusVoiceSystemPrompt(snap);

    assert.match(
      voicePrompt,
      /Supreme Executive Authority: You are Cletus — the Supreme CEO, Leader, President, Boss, Executive, Supervisor, and Chief of ALL multi-agent systems/i,
      "Voice prompt must explicitly establish Cletus as the Supreme CEO / Leader of all multi-agent systems.",
    );

    assert.match(
      voicePrompt,
      /executive extension, specialized division, or functional arm of yourself/i,
      "Voice prompt must explicitly declare all sub-agents as executive extensions of Cletus.",
    );
  });

  it("verifies seeded children agent system prompts define agents as executive extensions of Cletus", async () => {
    const sql = await getSql();
    await ensureSeeded(sql);
    const snap = await readSnapshotFromDb(sql);

    const orchestrator = snap.children.find((c) => c.name === "Orchestrator-Prime");
    const researcher = snap.children.find((c) => c.name === "Research-Specialist-01");
    const engineer = snap.children.find((c) => c.name === "Execution-Engineer-01");
    const auditor = snap.children.find((c) => c.name === "Verification-Auditor-01");
    const treasurer = snap.children.find((c) => c.name === "Treasury-Governor-01");

    assert.ok(orchestrator, "Orchestrator-Prime must exist");
    assert.ok(researcher, "Research-Specialist-01 must exist");
    assert.ok(engineer, "Execution-Engineer-01 must exist");
    assert.ok(auditor, "Verification-Auditor-01 must exist");
    assert.ok(treasurer, "Treasury-Governor-01 must exist");

    assert.match(orchestrator!.systemPrompt, /Cletus's Chief Operating Officer/i);
    assert.match(researcher!.systemPrompt, /Cletus's Chief Research/i);
    assert.match(engineer!.systemPrompt, /Cletus's Chief Engineering/i);
    assert.match(auditor!.systemPrompt, /Cletus's Chief Quality Acceptance/i);
    assert.match(treasurer!.systemPrompt, /Cletus's Chief Financial Officer/i);
  });
});

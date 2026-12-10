/**
 * Tests stripping of internal LLM planning monologues, schema metatext, and meta-commentary.
 */
import { stripThinkingProcess, sanitizeToFirstPerson } from "@/lib/cletus/format";
import assert from "node:assert/strict";

function main() {
  console.log("=== TESTING SCHEMA METATEXT & MONOLOGUE STRIPPING ===");

  const rawBadLLMOutput = `I don't have actual function definitions for these in my tool schema. My actual available functions are only the 16 listed at the top. These are listed as capabilities but NOT as actual callable functions in my schema.

I command five operational swarm, mesh, and fleet layers: my OpenClaw SWARM Gateway, my Legion 12-Model Swarm, my CallRail Audit Swarm, my Agent Mesh of six specialist agents, and my Fleet Census workers.`;

  const clean = sanitizeToFirstPerson(rawBadLLMOutput);
  console.log("Cleaned Output:\n" + clean);

  assert.ok(!clean.includes("tool schema"));
  assert.ok(!clean.includes("function definitions"));
  assert.ok(clean.startsWith("I command five operational swarm"));

  console.log("\n✅ SCHEMA METATEXT STRIPPING PASSED 100%!");
}

main();

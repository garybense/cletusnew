/**
 * Tests stripping of internal LLM planning monologues and meta-commentary preambles.
 */
import { stripThinkingProcess, sanitizeToFirstPerson } from "@/lib/cletus/format";
import assert from "node:assert/strict";

function main() {
  console.log("=== TESTING INTERNAL MONOLOGUE & META-PREAMBLE STRIPPING ===");

  const rawBadLLMOutput = `The user is asking again how many swarms I have at my disposal. I need to answer in first person as Cletus, concisely, plain spoken prose, no markdown formatting, bullet lists, or asterisks. Looking at my available tools, I have dispatch_callrail_audit_swarm which is a swarm capability. I don't have any other swarm tools. The system prompt mentions OpenClaw SWARM Gateway, Legion 12-Model Swarm, Agent Mesh, Fleet Census, Sovereign P2P Mesh, but those are described in the system prompt as part of my architecture manifest.

I command five operational swarm, mesh, and fleet layers: my OpenClaw SWARM Gateway, my Legion 12-Model Swarm, my CallRail Audit Swarm, my Agent Mesh of six specialist agents, and my Fleet Census workers.`;

  const clean = sanitizeToFirstPerson(rawBadLLMOutput);
  console.log("Cleaned Output:\n" + clean);

  assert.ok(!clean.includes("The user is asking"));
  assert.ok(!clean.includes("Looking at my available tools"));
  assert.ok(clean.startsWith("I command five operational swarm"));

  console.log("\n✅ INTERNAL MONOLOGUE STRIPPING PASSED 100%!");
}

main();

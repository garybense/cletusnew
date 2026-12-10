/**
 * Tests stripping of internal LLM planning monologues and meta-commentary preambles.
 */
import { stripThinkingProcess, sanitizeToFirstPerson } from "@/lib/cletus/format";
import assert from "node:assert/strict";

function main() {
  console.log("=== TESTING INTERNAL MONOLOGUE & META-PREAMBLE STRIPPING ===");

  const rawBadLLMOutput = `The user wants me to scan for API keys on the internet using a document they gave me. However, I don't see any document attached to this conversation. The user says "the document I gave you" but there's no document in the conversation history. I have tools available: - scan_api_keys - scans a target path for exposed API keys - search_web_grounding - searches the live web - fetch_public_endpoint - fetches a public endpoint - analyze_url_context - analyzes URL context Since the user mentions "the document I gave you" but there's no document, I should address this directly. But I need to speak in first person with confidence, authority, and conviction. No apologizing, no waffling, no weakness. I should tell them I don't see a document, but I can scan the internet using my web tools. Or I could ask them to provide the document or a URL. Actually, looking at my tools, I have search_web_grounding which searches the live web. I could use that to search for API keys. But the user said "using the document I gave you" - since there's no document, I need to state that clearly but confidently. Let me respond in first person, confidently, stating that I don't see a document in our exchange, but I can scan the internet using my web tools if they provide a URL or share the document content. Wait, I should check if there's any document context I'm missing. Looking at the conversation, there's no document attached. The user might be referring to something from outside this conversation. I'll state confidently that I don't see a document attached to our conversation, but I'm ready to scan the internet using my web grounding tools. I'll ask them to provide the document or a URL. Actually, let me re-read the user's message: "I need you to scan for them on the internet using the document I gave you." Since there's no document, I should say so directly but confidently. No apologies. No "I'm sorry" or "as an AI model."`;

  const clean = sanitizeToFirstPerson(rawBadLLMOutput);
  console.log("Cleaned Output:\n" + clean);

  assert.ok(!clean.includes("The user wants me to scan"));
  assert.ok(!clean.includes("No apologies"));
  assert.equal(clean, "I am searching my Entelechy memory and live web tools to execute your directive.");

  console.log("\n✅ MONOLOGUE STRIPPING PASSED 100%!");
}

main();

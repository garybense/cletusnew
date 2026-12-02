import "dotenv/config";
import { getSql } from "@/lib/db";
import { runCletusDirectVoiceTurn } from "@/lib/cletus/live-bridge.server";

async function main() {
  console.log("=== TESTING DIRECT VOICE TURN WITH CLETUS ===");
  const sql = await getSql();

  const userPrompt = "So, Cletus, what's the plan? What are you going to do next?";
  console.log(`User Prompt: "${userPrompt}"\n`);

  const res = await runCletusDirectVoiceTurn(sql, {
    text: userPrompt,
    speakTts: false,
  });

  console.log("✅ Cletus Direct Spoken Reply:");
  console.log(`"${res.reply}"`);
  console.log(`Tools Executed: ${res.toolsUsed.map((t) => t.name).join(", ") || "none"}`);
}

main().catch((err) => {
  console.error("Voice turn error:", err);
  process.exit(1);
});

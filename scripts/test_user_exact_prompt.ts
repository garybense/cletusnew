/**
 * Real-world verification test of the user's exact query:
 * "I need you to scan for them on the internet using the document I gave you."
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";
import { runCletusDirectVoiceTurn } from "@/lib/cletus/live-bridge.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== TESTING OPERATOR'S EXACT PROMPT ON LIVE CLETUS VOICE ENGINE ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);

  const prompt = "I need you to scan for them on the internet using the document I gave you.";
  console.log(`Operator Directive: "${prompt}"\n`);

  const res = await runCletusDirectVoiceTurn(sql, {
    userText: prompt,
    speakTts: false,
  });

  console.log("-------------------------------------------------------------------------");
  console.log("✅ CLETUS LIVE RESPONSE:");
  console.log(res.reply);
  console.log("-------------------------------------------------------------------------");
  console.log("Tools Executed:", res.toolsUsed.map((t) => t.name).join(", "));
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});

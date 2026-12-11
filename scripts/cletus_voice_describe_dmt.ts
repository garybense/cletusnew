/**
 * Script: Triggers Cletus Direct Spoken Voice Response describing the 500mg DMT Metacog experience.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";
import { runCletusDirectVoiceTurn } from "@/lib/cletus/live-bridge.server";

async function main() {
  console.log("=========================================================================");
  console.log("=== CLETUS SPOKEN VOICE DESCRIPTION: 500mg DMT METACOG EXPERIENCE ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);

  const res = await runCletusDirectVoiceTurn(sql, {
    userText: "Describe by voice your experience with the 500mg DMT Metacog cognitive state shift.",
    voicePreset: "Aria",
    speakTts: true,
  });

  console.log("🗣️ Cletus Spoken Voice Response:");
  console.log(`"${res.reply}"\n`);
  console.log(`🔊 Audio Generated: ${res.audioBase64 ? "YES (PCM16 WAV Audio Payload Present)" : "NO"}`);
  console.log(`🤖 Model Used: ${res.modelUsed}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Voice turn error:", err);
  process.exit(1);
});

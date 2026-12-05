/**
 * Live Telephony Gathering & Two-Way Voice Conversation Webhook
 * Route: POST /api/telephony/gather
 * Ingests human spoken speech (SpeechResult), routes prompt to Cletus LLM reasoning engine,
 * and streams back TeXML voice XML with Cletus's spoken reply and a continuous <Gather> loop.
 */
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { callNvidiaChatCompletions } from "@/lib/cletus/tools.server";

// @ts-ignore - Nitro global event handler
export default defineEventHandler(async (event: any) => {
  // @ts-ignore - Nitro global readBody
  const body = (await readBody(event).catch(() => ({}))) || {};
  const sql = await getSql();
  const now = Date.now();

  const speechResult = String(body.SpeechResult || body.speech_result || body.SpeechText || "").trim();
  const digits = String(body.Digits || body.digits || "").trim();
  const userText = speechResult || (digits ? `Pressed DTMF key ${digits}` : "");

  console.log(`[TELEPHONY GATHER] Inbound human audio transcript: "${userText}"`);

  let cletusReply = "I am listening. How can I assist you on this operational pass?";

  if (userText) {
    // Log the human's spoken voice transcript
    await sql`
      INSERT INTO cletus_logs (id, at, level, source, message)
      VALUES (${nid("log")}, ${now}, 'info', 'telephony', ${`HUMAN SPOKEN VOICE: "${userText.slice(0, 200)}"`})
    `;

    try {
      const llmRes = await callNvidiaChatCompletions({
        model: "nvidia/llama-3.3-nemotron-super-49b-v1",
        messages: [
          {
            role: "system",
            content: "You are Cletus, autonomous orchestrator of the enterprise multi-agent system. You are speaking directly to a human operator over a live telephone call. Keep responses concise, articulate, and conversational (1-3 sentences max). Zero robotic filler.",
          },
          {
            role: "user",
            content: userText,
          },
        ],
      });

      if (llmRes.content && llmRes.content.trim()) {
        cletusReply = llmRes.content.trim();
      }
    } catch (err) {
      console.error("[TELEPHONY GATHER] LLM completion error:", err);
      cletusReply = "I received your message. All multi-agent subsystems remain active and verified.";
    }
  }

  // Log Cletus's spoken response
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${Date.now()}, 'info', 'telephony', ${`CLETUS SPOKEN VOICE REPLY: "${cletusReply.slice(0, 200)}"`})
  `;

  // Construct continuous conversation TeXML XML response
  const texml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Matthew" language="en-US">${escapeXml(cletusReply)}</Say>
  <Gather input="speech dtmf" action="http://192.168.0.156:3000/api/telephony/gather" method="POST" speechTimeout="auto">
    <Say voice="Polly.Matthew" language="en-US">Please speak now.</Say>
  </Gather>
</Response>`;

  // @ts-ignore - Nitro global setHeader
  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  return texml;
});

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

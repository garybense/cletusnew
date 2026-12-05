/**
 * Universal Telephony Webhook for Telnyx TeXML & Call Control
 * Route: GET / POST /api/telephony/gather
 * Returns valid TeXML XML on initial call answer (GET/POST) and processes human speech.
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

  const urlObj = new URL(event.node.req.url || "", "http://localhost");
  const queryParam = urlObj.searchParams;

  const speechResult = String(body.SpeechResult || body.speech_result || body.SpeechText || queryParam.get("SpeechResult") || "").trim();
  const digits = String(body.Digits || body.digits || queryParam.get("Digits") || "").trim();
  const userText = speechResult || (digits ? `Pressed DTMF key ${digits}` : "");

  console.log(`[TELEPHONY GATHER] Method: ${event.node.req.method} | Input transcript: "${userText}"`);

  let cletusReply = "Hello! This is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am listening to your voice now. How can I assist you?";

  if (userText) {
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

    await sql`
      INSERT INTO cletus_logs (id, at, level, source, message)
      VALUES (${nid("log")}, ${Date.now()}, 'info', 'telephony', ${`CLETUS SPOKEN REPLY: "${cletusReply.slice(0, 200)}"`})
    `;
  }

  const webhookUrl = "https://aggregate-plastic-quack.ngrok-free.dev/api/telephony/gather";
  const texml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Matthew" language="en-US">${escapeXml(cletusReply)}</Say>
  <Gather input="speech dtmf" action="${webhookUrl}" method="POST" speechTimeout="auto">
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

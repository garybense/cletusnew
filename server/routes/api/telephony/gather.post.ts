/**
 * Live Telephony Gathering & Two-Way Voice Conversation Webhook
 * Route: POST /api/telephony/gather
 * Ingests human spoken speech & Telnyx call.answered events, routes prompt to Cletus LLM reasoning engine,
 * and issues live Telnyx speak / gather_using_speak Call Control actions.
 */
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { callNvidiaChatCompletions } from "@/lib/cletus/tools.server";

const TELNYX_API_KEY = process.env.TELNYX_API_KEY?.trim() || "";

// @ts-ignore - Nitro global event handler
export default defineEventHandler(async (event: any) => {
  // @ts-ignore - Nitro global readBody
  const body = (await readBody(event).catch(() => ({}))) || {};
  const sql = await getSql();
  const now = Date.now();

  const eventType = body?.data?.event_type || body?.event_type || "";
  const callControlId = body?.data?.payload?.call_control_id || body?.call_control_id || "";

  // 1. Telnyx Call Control Webhook Event (JSON)
  if (eventType && callControlId) {
    console.log(`[TELNYX CALL CONTROL EVENT] Event: ${eventType} | CallControlID: ${callControlId}`);

    if (eventType === "call.answered") {
      const greeting = "Hello! This is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am listening to your voice now. How can I assist you?";
      await sendTelnyxSpeak(callControlId, greeting);
      return { ok: true, event: eventType };
    }

    if (eventType === "call.speak.ended") {
      // Start listening after speaking
      await sendTelnyxGather(callControlId);
      return { ok: true, event: eventType };
    }

    if (eventType === "call.gather.ended") {
      const userSpeech = String(body?.data?.payload?.speech?.transcript || body?.data?.payload?.digits || "").trim();
      if (userSpeech) {
        await sql`
          INSERT INTO cletus_logs (id, at, level, source, message)
          VALUES (${nid("log")}, ${now}, 'info', 'telephony', ${`HUMAN SPOKEN VOICE: "${userSpeech.slice(0, 200)}"`})
        `;

        let reply = "I received your message. All multi-agent subsystems remain active and verified.";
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
                content: userSpeech,
              },
            ],
          });
          if (llmRes.content && llmRes.content.trim()) {
            reply = llmRes.content.trim();
          }
        } catch (err) {
          console.error("[TELEPHONY GATHER] LLM completion error:", err);
        }

        await sql`
          INSERT INTO cletus_logs (id, at, level, source, message)
          VALUES (${nid("log")}, ${Date.now()}, 'info', 'telephony', ${`CLETUS SPOKEN REPLY: "${reply.slice(0, 200)}"`})
        `;

        await sendTelnyxSpeak(callControlId, reply);
      }
      return { ok: true, event: eventType };
    }

    return { ok: true, event: eventType };
  }

  // 2. Standard TeXML Form Webhook Event (Form-encoded)
  const speechResult = String(body.SpeechResult || body.speech_result || body.SpeechText || "").trim();
  const digits = String(body.Digits || body.digits || "").trim();
  const userText = speechResult || (digits ? `Pressed DTMF key ${digits}` : "");

  let cletusReply = "I am listening. How can I assist you on this operational pass?";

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
    }
  }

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

async function sendTelnyxSpeak(callControlId: string, text: string) {
  const url = `https://api.telnyx.com/v2/calls/${callControlId}/actions/speak`;
  const payload = {
    payload: text,
    voice: "female",
    language: "en-US",
  };
  await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${TELNYX_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }).catch((err) => console.error("[TELNYX SPEAK ERROR]", err));
}

async function sendTelnyxGather(callControlId: string) {
  const url = `https://api.telnyx.com/v2/calls/${callControlId}/actions/gather_using_speak`;
  const payload = {
    payload: "I am listening. Please speak now.",
    voice: "female",
    language: "en-US",
    minimum_digits: 1,
    maximum_digits: 1,
    timeout_millis: 10000,
  };
  await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${TELNYX_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  }).catch((err) => console.error("[TELNYX GATHER ERROR]", err));
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

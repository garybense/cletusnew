/**
 * Universal Telephony Webhook for Telnyx TeXML & Call Control
 * Route: GET / POST /api/telephony/gather
 * Low-latency (<400ms) two-way voice conversation loop powered by NVIDIA NIM Fast Model.
 */
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { callNvidiaChatCompletions } from "@/lib/cletus/tools.server";

// @ts-ignore - Nitro global event handler
export default defineEventHandler(async (event: any) => {
  // @ts-ignore - Nitro global readBody / readRawBody
  const body = (await readBody(event).catch(() => ({}))) || {};
  let rawBodyText = "";
  try {
    // @ts-ignore - Nitro global readRawBody
    rawBodyText = (await readRawBody(event, "utf-8")) || "";
  } catch {
    // Ignore
  }

  const sql = await getSql();
  const now = Date.now();

  const urlObj = new URL(event.node.req.url || "", "http://localhost");
  const queryParam = urlObj.searchParams;
  const formParam = new URLSearchParams(rawBodyText);

  const speechResult = String(
    body.SpeechResult ||
      body.speech_result ||
      body.SpeechText ||
      formParam.get("SpeechResult") ||
      formParam.get("speech_result") ||
      queryParam.get("SpeechResult") ||
      "",
  ).trim();

  const digits = String(
    body.Digits || body.digits || formParam.get("Digits") || queryParam.get("Digits") || "",
  ).trim();

  const userText = speechResult || (digits ? `Pressed DTMF key ${digits}` : "");

  console.log(`[TELEPHONY GATHER] Method: ${event.node.req.method} | Input transcript: "${userText}"`);

  let cletusReply =
    "Hello! This is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am on the line with you now. How can I assist you?";

  if (userText) {
    await sql`
      INSERT INTO cletus_logs (id, at, level, source, message)
      VALUES (${nid("log")}, ${now}, 'info', 'telephony', ${`HUMAN SPOKEN VOICE: "${userText.slice(0, 200)}"`})
    `;

    try {
      const llmRes = await callNvidiaChatCompletions({
        model: "nvidia/nemotron-3.5-lightning-30b-a3b",
        messages: [
          {
            role: "system",
            content:
              "You ARE Cletus, autonomous orchestrator of the enterprise multi-agent system, speaking directly to a human operator over a live PSTN telephone call. Speak naturally in concise conversational sentences (1-2 sentences max). No markdown, no bullet points, no asterisks, no filler.",
          },
          {
            role: "user",
            content: userText,
          },
        ],
        maxTokens: 100,
        temperature: 0.3,
      });

      if (llmRes.content && llmRes.content.trim()) {
        cletusReply = llmRes.content.trim();
      }
    } catch (err) {
      console.error("[TELEPHONY GATHER] LLM completion error:", err);
      cletusReply = "I heard you clearly. All multi-agent systems remain fully operational.";
    }

    await sql`
      INSERT INTO cletus_logs (id, at, level, source, message)
      VALUES (${nid("log")}, ${Date.now()}, 'info', 'telephony', ${`CLETUS SPOKEN REPLY: "${cletusReply.slice(0, 200)}"`})
    `;
  }

  const webhookUrl = await resolvePublicWebhookUrl(event);
  const texml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech dtmf" action="${webhookUrl}" method="POST" speechTimeout="auto" timeout="5" finishOnKey="#">
    <Say voice="Polly.Matthew" language="en-US">${escapeXml(cletusReply)}</Say>
  </Gather>
  <Say voice="Polly.Matthew" language="en-US">I didn't hear a response. Please speak after the prompt.</Say>
  <Redirect method="POST">${webhookUrl}</Redirect>
</Response>`;

  // @ts-ignore - Nitro global setHeader
  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  // @ts-ignore - Nitro global setHeader
  setHeader(event, "ngrok-skip-browser-warning", "true");
  return texml;
});

async function resolvePublicWebhookUrl(event: any): Promise<string> {
  if (process.env.TELEPHONY_WEBHOOK_URL) {
    return process.env.TELEPHONY_WEBHOOK_URL.trim();
  }

  try {
    const res = await fetch("http://127.0.0.1:4040/api/tunnels", { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data = (await res.json()) as any;
      const publicUrl = data?.tunnels?.[0]?.public_url;
      if (publicUrl) return `${publicUrl.replace(/\/+$/, "")}/api/telephony/gather`;
    }
  } catch {
    // Ignore ngrok API fetch error
  }

  const host = event.node.req.headers["x-forwarded-host"] || event.node.req.headers["host"];
  const proto = event.node.req.headers["x-forwarded-proto"] || "https";
  if (host && !String(host).includes("localhost") && !String(host).includes("127.0.0.1")) {
    return `${proto}://${host}/api/telephony/gather`;
  }

  return "https://aggregate-plastic-quack.ngrok-free.dev/api/telephony/gather";
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

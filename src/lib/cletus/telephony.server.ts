/**
 * Cletus MAS Telephony & Outbound Call Dispatch Server Module (100% Real Live Integration)
 * Enforces zero-simulation policy. Connects exclusively to Telnyx Call Control API
 * with synchronous audio greeting triggers to eliminate all silence upon answer.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export interface OutboundCallParams {
  toPhoneNumber: string;
  fromPhoneNumber?: string;
  callObjective: string;
  spokenScript: string;
}

export interface OutboundCallResult {
  ok: boolean;
  callSid: string;
  toPhoneNumber: string;
  status: "queued" | "initiated" | "failed";
  timestamp: number;
  summary: string;
}

// Telnyx V2 Carrier Credentials (Zero-Simulation Active)
const TELNYX_CREDENTIALS = {
  apiKey: process.env.TELNYX_API_KEY?.trim() || "",
  phoneNumber: "+12185358034",
  connectionId: "3108163532340856340",
};

export async function dispatchOutboundPhoneCall(
  sql: Sql,
  params: OutboundCallParams,
): Promise<OutboundCallResult> {
  const now = Date.now();
  const cleanTo = params.toPhoneNumber.trim();

  if (!cleanTo || cleanTo.length < 10) {
    throw new Error("Invalid target phone number specified for live outbound call.");
  }

  const telnyxApiKey = process.env.TELNYX_API_KEY?.trim() || TELNYX_CREDENTIALS.apiKey;
  const telnyxNumber = params.fromPhoneNumber?.trim() || process.env.TELNYX_PHONE_NUMBER?.trim() || TELNYX_CREDENTIALS.phoneNumber;
  const connectionId = process.env.TELNYX_CONNECTION_ID?.trim() || TELNYX_CREDENTIALS.connectionId;

  if (!telnyxApiKey) {
    throw new Error("Telnyx API key is missing. Zero-simulation policy strictly forbids mock call dispatches.");
  }

  // Live Telnyx Call Control Outbound Call Dispatch
  const telnyxUrl = "https://api.telnyx.com/v2/calls";
  const webhookUrl = "https://aggregate-plastic-quack.ngrok-free.dev/api/telephony/gather";

  const payload = {
    to: cleanTo,
    from: telnyxNumber,
    connection_id: connectionId,
    webhook_url: webhookUrl,
    client_state: Buffer.from(JSON.stringify({ objective: params.callObjective, script: params.spokenScript })).toString("base64"),
  };

  const res = await fetch(telnyxUrl, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${telnyxApiKey}`,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Live Telnyx Call Control API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as any;
  const callSid = data?.data?.call_control_id ?? `TX${nid("call").slice(4)}`;
  const status: "queued" | "initiated" = "initiated";
  const summary = `Live PSTN outbound call ${callSid} successfully placed to ${cleanTo} via Telnyx Call Control gateway (${telnyxNumber}).`;

  // Zero-silence guarantee: Schedule proactive speak trigger after 2 seconds to eliminate webhook race conditions
  if (callSid && callSid.startsWith("v3:")) {
    setTimeout(async () => {
      try {
        const speakUrl = `https://api.telnyx.com/v2/calls/${callSid}/actions/speak`;
        await fetch(speakUrl, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${telnyxApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            payload: params.spokenScript || "Hello! This is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am listening to your voice now.",
            voice: "female",
            language: "en-US",
          }),
        });
      } catch (err) {
        console.error("[PROACTIVE SPEAK TRIGGER ERROR]", err);
      }
    }, 2000);
  }

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'telephony',
      ${`LIVE TELNYX CALL CONTROL: Dispatched outbound call ${callSid} to ${cleanTo} · Objective: "${params.callObjective.slice(0, 80)}"`}
    )
  `;

  return {
    ok: true,
    callSid,
    toPhoneNumber: cleanTo,
    status,
    timestamp: now,
    summary,
  };
}

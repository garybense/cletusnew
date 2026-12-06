/**
 * Cletus MAS Telephony & Outbound Call Dispatch Server Module (100% Real Live Integration)
 * Enforces zero-simulation policy. Connects exclusively to Telnyx v2 TeXML API
 * to execute clean outbound PSTN voice calls with zero voicemail prompts and active conversation gathering.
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
  texmlAppId: "3108370816161547504",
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
  const texmlAppId = process.env.TELNYX_TEXML_APP_ID?.trim() || TELNYX_CREDENTIALS.texmlAppId;

  if (!telnyxApiKey) {
    throw new Error("Telnyx API key is missing. Zero-simulation policy strictly forbids mock call dispatches.");
  }

  // Live Telnyx TeXML Outbound Call Dispatch with Active Conversation Loop (Zero Voicemail / Zero Leave-Message Prompts)
  const telnyxUrl = `https://api.telnyx.com/v2/texml/calls/${texmlAppId}`;
  const webhookUrl = "https://aggregate-plastic-quack.ngrok-free.dev/api/telephony/gather";

  const spokenText = params.spokenScript || "Hello! This is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am on the line with you now.";
  const texmlXml = `<Response><Say voice="Polly.Matthew" language="en-US">${spokenText}</Say><Gather input="speech dtmf" action="${webhookUrl}" method="POST" timeout="15"><Say voice="Polly.Matthew" language="en-US">I am listening. Please go ahead and speak.</Say></Gather></Response>`;

  const payload = {
    To: cleanTo,
    From: telnyxNumber,
    Texml: texmlXml,
    Url: webhookUrl,
    machine_detection: "disabled",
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
    throw new Error(`Live Telnyx TeXML API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as any;
  const callSid = data?.call_sid ?? `TX${nid("call").slice(4)}`;
  const status: "queued" | "initiated" = "initiated";
  const summary = `Live PSTN outbound call ${callSid} successfully placed to ${cleanTo} via Telnyx TeXML gateway (${telnyxNumber}).`;

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'telephony',
      ${`LIVE TELNYX TEXML: Dispatched outbound call ${callSid} to ${cleanTo} · Objective: "${params.callObjective.slice(0, 80)}"`}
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

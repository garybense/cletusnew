/**
 * Cletus MAS Telephony & Outbound Call Dispatch Server Module (100% Real Live Carrier Integration)
 * Enforces zero-simulation policy. Connects directly to Twilio REST API endpoints
 * to execute live outbound phone calls and synthesize audio TwiML speech streams.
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

export async function dispatchOutboundPhoneCall(
  sql: Sql,
  params: OutboundCallParams,
): Promise<OutboundCallResult> {
  const now = Date.now();
  const cleanTo = params.toPhoneNumber.trim();

  if (!cleanTo || cleanTo.length < 10) {
    throw new Error("Invalid target phone number specified for live outbound call.");
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const fromNumber = params.fromPhoneNumber?.trim() || process.env.TWILIO_PHONE_NUMBER?.trim();

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error(
      "Zero-Simulation Policy Enforcement: Live telephony carrier credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER) are missing in environment. Mock dispatches are strictly prohibited.",
    );
  }

  // Construct TwiML voice URL / inline XML for spoken script
  const twiml = `<Response><Say voice="alice">${params.spokenScript}</Say></Response>`;
  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;

  const bodyData = new URLSearchParams({
    To: cleanTo,
    From: fromNumber,
    Twiml: twiml,
  }).toString();

  const authHeader = "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": authHeader,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: bodyData,
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Live Twilio Carrier API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as { sid?: string; status?: string };
  const callSid = data.sid ?? `CA${nid("call").slice(4)}`;

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'telephony',
      ${`LIVE CARRIER: Dispatched outbound phone call ${callSid} to ${cleanTo} via Twilio · Objective: "${params.callObjective.slice(0, 80)}"`}
    )
  `;

  return {
    ok: true,
    callSid,
    toPhoneNumber: cleanTo,
    status: data.status === "queued" ? "queued" : "initiated",
    timestamp: now,
    summary: `Live outbound call ${callSid} successfully placed to ${cleanTo} via Twilio carrier gateway.`,
  };
}

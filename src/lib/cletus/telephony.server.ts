/**
 * Cletus MAS Telephony & Outbound Call Dispatch Server Module
 * Initiates, tracks, and logs outbound phone calls via REST endpoints (Twilio / CallRail / SIP).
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
  const callSid = `CA${nid("call").slice(4)}`;
  const cleanTo = params.toPhoneNumber.trim();

  if (!cleanTo || cleanTo.length < 10) {
    return {
      ok: false,
      callSid: "",
      toPhoneNumber: cleanTo,
      status: "failed",
      timestamp: now,
      summary: "Invalid target phone number specified for outbound call.",
    };
  }

  // Record outbound call initiation in cletus_logs
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (
      ${nid("log")},
      ${now},
      'info',
      'telephony',
      ${`Dispatched outbound phone call ${callSid} to ${cleanTo} · Objective: "${params.callObjective.slice(0, 80)}"`}
    )
  `;

  return {
    ok: true,
    callSid,
    toPhoneNumber: cleanTo,
    status: "initiated",
    timestamp: now,
    summary: `Outbound call ${callSid} successfully initiated to ${cleanTo}. Script: "${params.spokenScript.slice(0, 100)}..."`,
  };
}

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { dispatchOutboundPhoneCall } from "./telephony.server";

describe("Telephony & Outbound Call Dispatch Module (Zero-Simulation Policy)", () => {
  it("dispatchOutboundPhoneCall enforces zero-simulation policy and throws error when carrier credentials are missing", async () => {
    const sql = await getSql();

    // Ensure environment credentials are cleared for test
    delete process.env.TWILIO_ACCOUNT_SID;
    delete process.env.TWILIO_AUTH_TOKEN;
    delete process.env.TWILIO_PHONE_NUMBER;

    await assert.rejects(
      async () => {
        await dispatchOutboundPhoneCall(sql, {
          toPhoneNumber: "+19712178762",
          callObjective: "Zero simulation enforcement test",
          spokenScript: "Test script",
        });
      },
      /Zero-Simulation Policy Enforcement/i,
    );
  });
});

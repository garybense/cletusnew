import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { dispatchOutboundPhoneCall } from "./telephony.server";

describe("Telephony & Outbound Call Dispatch Module", () => {
  it("dispatchOutboundPhoneCall validates target phone number and initiates call", async () => {
    const sql = await getSql();

    const res1 = await dispatchOutboundPhoneCall(sql, {
      toPhoneNumber: "+1 818 555 0199",
      callObjective: "Verify service status",
      spokenScript: "Hello, this is Cletus initiating an automated verification call.",
    });

    assert.equal(res1.ok, true);
    assert.equal(res1.status, "initiated");
    assert.ok(res1.callSid.startsWith("CA"));
    assert.ok(res1.summary.includes("initiated"));

    const res2 = await dispatchOutboundPhoneCall(sql, {
      toPhoneNumber: "123",
      callObjective: "Invalid number test",
      spokenScript: "Test script",
    });

    assert.equal(res2.ok, false);
    assert.equal(res2.status, "failed");
  });
});

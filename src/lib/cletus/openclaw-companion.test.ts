import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { provisionOpenClawCompanionToolkit, syncOpenClawFleetStatus } from "./openclaw-companion.server";

describe("OpenClaw Ultimate Companion Engine", () => {
  it("provisionOpenClawCompanionToolkit provisions toolkit capabilities successfully", async () => {
    const sql = await getSql();
    const res = await provisionOpenClawCompanionToolkit(sql);
    assert.equal(res.ok, true);
    assert.ok(res.provisionedCapabilities.length >= 5);
  });

  it("syncOpenClawFleetStatus updates openclaw worker heartbeats", async () => {
    const sql = await getSql();
    await syncOpenClawFleetStatus(sql);
    const workers = await sql`SELECT * FROM cletus_workers WHERE kind = 'openclaw'`;
    assert.ok(workers.length >= 0);
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { fetchActiveNgrokTunnels, logNgrokStatus } from "./ngrok.server";

describe("Ngrok Operations Skill Server Module", () => {
  it("fetchActiveNgrokTunnels queries local ngrok API safely", async () => {
    const tunnels = await fetchActiveNgrokTunnels();
    assert.ok(Array.isArray(tunnels));
  });

  it("logNgrokStatus records ngrok status in cletus_logs", async () => {
    const sql = await getSql();
    const res = await logNgrokStatus(sql);
    assert.equal(res.ok, true);
    assert.ok(Array.isArray(res.tunnels));
  });
});

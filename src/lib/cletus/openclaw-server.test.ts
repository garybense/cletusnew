import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import {
  getOpenClawConfig,
  checkOpenClawServerHealth,
  executeOpenClawAgentTurn,
} from "./openclaw-server.server";

describe("OpenClaw Agent Server Integration Module", () => {
  it("getOpenClawConfig returns configured server URL and timeout settings", () => {
    const config = getOpenClawConfig();
    assert.ok(typeof config.serverUrl === "string");
    assert.ok(config.serverUrl.includes("openclaw"));
    assert.equal(config.timeoutMs, 30000);
  });

  it("checkOpenClawServerHealth returns health status object", async () => {
    const health = await checkOpenClawServerHealth();
    assert.equal(typeof health.ok, "boolean");
    assert.equal(typeof health.status, "string");
    assert.equal(typeof health.latencyMs, "number");
  });

  it("executeOpenClawAgentTurn routes turn specifically for openclaw agent workers", async () => {
    const sql = await getSql();
    const res = await executeOpenClawAgentTurn(sql, {
      agentName: "Execution-Engineer-01",
      agentRole: "engineering",
      prompt: "Synthesize vector indexing capability",
    });

    assert.equal(res.ok, true);
    assert.equal(res.agentName, "Execution-Engineer-01");
    assert.ok(res.output.includes("OpenClaw"));
  });
});

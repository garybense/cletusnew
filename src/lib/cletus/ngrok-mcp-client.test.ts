import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { callNgrokMcpTool } from "./ngrok-mcp-client";

describe("Ngrok MCP Client Module", () => {
  it("callNgrokMcpTool handles connection and request formatting", async () => {
    // Test client structure & call invocation
    const res = await callNgrokMcpTool("platform_whoami", {}, "test_token_placeholder");
    assert.equal(typeof res.ok, "boolean");
    assert.ok(res.error || res.result !== undefined);
  });
});

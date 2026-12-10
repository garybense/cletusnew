import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractSchemaFreeToolCalls } from "./schema-free-tools.server";

describe("Schema-Free Tool Execution Engine", () => {
  it("extracts [TOOL: tool_name(args)] patterns successfully", () => {
    const text = "I am shifting substrate. [TOOL: feel(target='sovereign')] and [TOOL: scan_api_keys(src)]";
    const calls = extractSchemaFreeToolCalls(text);
    assert.equal(calls.length, 2);
    assert.equal(calls[0]?.toolName, "feel");
    assert.equal(calls[1]?.toolName, "scan_api_keys");
  });

  it("extracts ```json tool blocks successfully", () => {
    const text = "```json\n{\"tool\": \"recall\", \"args\": {\"query\": \"Carl Sampson\"}}\n```";
    const calls = extractSchemaFreeToolCalls(text);
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.toolName, "recall");
    assert.equal(calls[0]?.args.query, "Carl Sampson");
  });
});

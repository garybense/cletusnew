import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getMoltbookCredentials, saveMoltbookCredentials } from "./moltbook-tools";

describe("Moltbook Tools Server Module", () => {
  it("getMoltbookCredentials handles missing or env credentials safely", () => {
    const creds = getMoltbookCredentials();
    assert.ok(creds === null || typeof creds === "object");
  });

  it("saveMoltbookCredentials writes credentials cleanly", () => {
    saveMoltbookCredentials("test_key_123", "Cletus");
    const creds = getMoltbookCredentials();
    assert.ok(creds);
    assert.equal(creds?.agent_name, "Cletus");
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  loadProxyCandidates,
  checkProxyHealth,
  getNextProxy,
  getProxyPoolSnapshot,
} from "./proxy-pool.server";

describe("ProxyPoolManager Server Module", () => {
  it("loadProxyCandidates loads candidates from filesystem paths", () => {
    const candidates = loadProxyCandidates();
    assert.ok(Array.isArray(candidates));
    assert.ok(candidates.length > 0, "Should load proxy candidates from proxyreaper files");
  });

  it("getProxyPoolSnapshot returns initial snapshot shape", () => {
    const snap = getProxyPoolSnapshot();
    assert.equal(typeof snap.totalHealthy, "number");
    assert.ok(Array.isArray(snap.ring));
  });

  it("getNextProxy handles empty ring gracefully", () => {
    const px = getNextProxy();
    // Returns string if pool initialized or null if empty
    assert.ok(px === null || typeof px === "string");
  });
});

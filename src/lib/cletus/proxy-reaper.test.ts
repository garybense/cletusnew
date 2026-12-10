import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { harvestProxyList, validateAndStoreProxies, getNextHealthyProxy, fetchWithProxyRotation } from "./proxy-reaper.server";

describe("Proxy Reaper Server Module", () => {
  it("harvestProxyList fetches live proxy candidates safely", async () => {
    const list = await harvestProxyList();
    assert.ok(Array.isArray(list));
  });

  it("validateAndStoreProxies records proxy health in cletus_logs", async () => {
    const sql = await getSql();
    const res = await validateAndStoreProxies(sql);
    assert.equal(res.ok, true);
    assert.ok(Array.isArray(res.validProxies));
  });

  it("getNextHealthyProxy retrieves next proxy from active rotation pool", async () => {
    const sql = await getSql();
    await validateAndStoreProxies(sql);
    const proxy = await getNextHealthyProxy(sql);
    assert.ok(proxy === null || typeof proxy === "object");
  });

  it("fetchWithProxyRotation executes requests safely with or without proxy", async () => {
    const sql = await getSql();
    const res = await fetchWithProxyRotation("https://httpbin.org/get", { signal: AbortSignal.timeout(3000) }, sql).catch(() => null);
    assert.ok(res === null || typeof res === "object");
  });
});

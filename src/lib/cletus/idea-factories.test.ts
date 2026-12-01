import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSql } from "@/lib/db";
import { IDEA_FACTORIES, syncIdeaFactoryPeers } from "./idea-factories.server";

describe("Idea Factories Registry & Ingestion Module", () => {
  it("contains premier global research hubs including IEEE, ACM, arXiv, DeepMind, MSR, IBM, and DOE Labs", () => {
    assert.ok(Array.isArray(IDEA_FACTORIES));
    assert.ok(IDEA_FACTORIES.length >= 12);

    const ids = IDEA_FACTORIES.map((f) => f.id);
    assert.ok(ids.includes("fac_ieee"));
    assert.ok(ids.includes("fac_acm"));
    assert.ok(ids.includes("fac_arxiv"));
    assert.ok(ids.includes("fac_github"));
    assert.ok(ids.includes("fac_msr"));
    assert.ok(ids.includes("fac_google_deepmind"));
    assert.ok(ids.includes("fac_ibm_watson"));
    assert.ok(ids.includes("fac_inria"));
    assert.ok(ids.includes("fac_sri"));
    assert.ok(ids.includes("fac_ornl_anl_nersc"));
    assert.ok(ids.includes("fac_nist_nsf"));
  });

  it("syncIdeaFactoryPeers persists all research connectors into cletus_peers", async () => {
    const sql = await getSql();
    const count = await syncIdeaFactoryPeers(sql);
    assert.equal(count, IDEA_FACTORIES.length);

    const peers = await sql<{ id: string; name: string }>`
      SELECT id, name FROM cletus_peers WHERE id LIKE 'fac_%'
    `;
    assert.equal(peers.length, IDEA_FACTORIES.length);
  });
});

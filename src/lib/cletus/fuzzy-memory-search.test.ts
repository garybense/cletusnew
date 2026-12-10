import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fuzzySearchDomainMemories, tokenizeAndNormalize, expandConceptTokens } from "./fuzzy-memory-search";
import type { DomainMemoryItem } from "./types";

describe("Advanced Fuzzy & Concept Memory Search Engine", () => {
  it("tokenizeAndNormalize converts uppercase/punctuated text into clean tokens", () => {
    const tokens = tokenizeAndNormalize("Dorks for LEAKED Secrets & OpenAI!!!");
    assert.deepEqual(tokens, ["dorks", "for", "leaked", "secrets", "openai"]);
  });

  it("expandConceptTokens expands related concept keywords", () => {
    const expanded = expandConceptTokens(["dorks", "openai"]);
    assert.ok(expanded.has("dork"));
    assert.ok(expanded.has("secret"));
    assert.ok(expanded.has("google"));
    assert.ok(expanded.has("llm"));
  });

  it("fuzzySearchDomainMemories matches memories case-insensitively with concept expansion", () => {
    const sampleMemories: DomainMemoryItem[] = [
      {
        id: "mem_1",
        domainId: "mas_rnd",
        sourceType: "cycle",
        title: "Dorks for Leaked Secrets & OpenAI for Cletus",
        summary: "Secrets Leakage Guide covering sk-proj- and sk-ant- search patterns.",
        hasEmbedding: false,
        tags: ["dorks", "secrets"],
        createdAt: Date.now(),
      },
      {
        id: "mem_2",
        domainId: "mas_rnd",
        sourceType: "cycle",
        title: "Sovereignlocal-first memory economy",
        summary: "Database memory persistence rules.",
        hasEmbedding: false,
        tags: ["architecture"],
        createdAt: Date.now(),
      },
    ];

    const results = fuzzySearchDomainMemories(sampleMemories, "DORKS FOR LEAKED SECRETS AND OPENAI");
    assert.equal(results.length, 2);
    assert.equal(results[0]?.id, "mem_1");
  });
});

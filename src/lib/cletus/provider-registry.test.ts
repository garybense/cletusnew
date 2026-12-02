import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getPrimaryInferenceProvider,
  listInferenceProviders,
  INFERENCE_PROVIDERS,
} from "./provider-registry.server";

describe("Inference Provider & Harness Registry Module", () => {
  it("getPrimaryInferenceProvider returns NVIDIA NIM as the primary sovereign provider", () => {
    const primary = getPrimaryInferenceProvider();
    assert.equal(primary.id, "nvidia");
    assert.equal(primary.isPrimary, true);
    assert.equal(primary.supportsToolCalling, true);
    assert.equal(primary.supportsAudioSTT, true);
    assert.equal(primary.supportsAudioTTS, true);
    assert.equal(primary.primaryModel, "nvidia/llama-3.3-nemotron-super-49b-v1");
  });

  it("listInferenceProviders includes NVIDIA, OpenRouter, OpenAI, and Anthropic", () => {
    const providers = listInferenceProviders();
    assert.ok(Array.isArray(providers));
    assert.ok(providers.length >= 4);

    const ids = providers.map((p) => p.id);
    assert.ok(ids.includes("nvidia"));
    assert.ok(ids.includes("openrouter"));
    assert.ok(ids.includes("openai"));
    assert.ok(ids.includes("anthropic"));
  });
});

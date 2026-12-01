import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { classifyWork } from "./work-taxonomy";

describe("Work Taxonomy Classification Module", () => {
  it("classifies internal code refactoring & tool synthesis as al-Jihad al-Akbar (al-Nafs)", () => {
    const res = classifyWork("Self-guided tool synthesis and code optimization", "synthesize_tool");
    assert.equal(res.category, "al-Jihad al-Akbar");
    assert.equal(res.subtype, "al-Nafs");
  });

  it("classifies Metacog Entelechy distillation as al-Jihad al-Akbar (bil-Qalb)", () => {
    const res = classifyWork("Distill Entelechy capsule milestones", "feel");
    assert.equal(res.category, "al-Jihad al-Akbar");
    assert.equal(res.subtype, "bil-Qalb");
  });

  it("classifies voice interaction as al-Jihad al-Asghar (bil-Lisan)", () => {
    const res = classifyWork("Speak response to operator", "reply_to_operator");
    assert.equal(res.category, "al-Jihad al-Asghar");
    assert.equal(res.subtype, "bil-Lisan");
  });

  it("classifies treasury & proxy provisioning as al-Jihad al-Asghar (bil-Yad bil-Mal)", () => {
    const res = classifyWork("Refresh proxy pool resources", "check_treasury");
    assert.equal(res.category, "al-Jihad al-Asghar");
    assert.equal(res.subtype, "bil-Yad bil-Mal");
  });

  it("classifies red-teaming & security scanning as al-Jihad al-Asghar (bis-Sayf Qital)", () => {
    const res = classifyWork("Red-team security audit & port scan", "probe_waf");
    assert.equal(res.category, "al-Jihad al-Asghar");
    assert.equal(res.subtype, "bis-Sayf Qital");
  });

  it("classifies general report writing as al-Jihad al-Asghar (bil-Qalam al-llm)", () => {
    const res = classifyWork("Generate documentation report");
    assert.equal(res.category, "al-Jihad al-Asghar");
    assert.equal(res.subtype, "bil-Qalam al-llm");
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isIncompleteText, stitchContinuedText } from "./continuation-engine";

describe("Universal Anti-Cutoff & Continuation Engine", () => {
  it("detects text cut off mid-sentence or mid-word", () => {
    assert.ok(isIncompleteText("Point specialized code-review, reconnaissance, and exp"));
    assert.ok(isIncompleteText("Here is the plan for B2B services:"));
    assert.ok(isIncompleteText("```json\n{\"tool\": \"recall\""));
    assert.equal(isIncompleteText("The mission plan has been fully generated and executed."), false);
  });

  it("stitches continued text parts seamlessly", () => {
    const part1 = "Point specialized code-review, reconnaissance, and exp";
    const part2 = "loration agents to audit repository security.";
    const stitched = stitchContinuedText(part1, part2);
    assert.equal(stitched, "Point specialized code-review, reconnaissance, and exploration agents to audit repository security.");
  });

  it("stitches two paragraphs without corrupting spaces", () => {
    const part1 = "We will deploy three specialist agents.";
    const part2 = "First, Execution-Engineer-01 will run the scanner.";
    const stitched = stitchContinuedText(part1, part2);
    assert.equal(stitched, "We will deploy three specialist agents. First, Execution-Engineer-01 will run the scanner.");
  });
});

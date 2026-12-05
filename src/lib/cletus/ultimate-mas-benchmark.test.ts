import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runUltimateMasBenchmark } from "../../../scripts/ultimate_mas_mesh_benchmark";

describe("The Ultimate Multi-Agent System (MAS) & Mesh Benchmark Test Battery", () => {
  it("runUltimateMasBenchmark executes all 6 MAS & Mesh benchmark stages with 100% pass rate", async () => {
    const report = await runUltimateMasBenchmark();

    assert.equal(report.totalStages, 6);
    assert.equal(report.passedStages, 6);
    assert.equal(report.overallScorePercent, 100);

    for (const stage of report.stages) {
      assert.equal(stage.passed, true, `Stage ${stage.stageNumber} (${stage.stageName}) failed.`);
      assert.ok(stage.durationMs >= 0);
      assert.ok(stage.details.length > 0);
    }
  });
});

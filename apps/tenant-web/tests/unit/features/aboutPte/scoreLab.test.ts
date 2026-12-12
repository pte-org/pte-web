import { describe, expect, it } from "vitest";
import { initialLabValues } from "../../../../features/aboutPte/hooks/useScoreLab";
import { labAverages } from "../../../../features/aboutPte/utils/labScoring";
import { LAB_SPECS, labItemScore } from "../../../../features/aboutPte/constants/labItems";
import { STANDARD_TASK_WEIGHTS } from "../../../../features/aboutPte/constants/scoringWeights";

const extreme = (best: boolean) =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [
      task.key,
      LAB_SPECS[task.key].controls.map((c) => (best === (c.key !== "wrongPicks") ? c.max : 0)),
    ]),
  );

describe("score lab item rules", () => {
  it("has a spec for every question type", () => {
    for (const task of STANDARD_TASK_WEIGHTS) expect(LAB_SPECS[task.key], task.key).toBeDefined();
  });

  it("scores Describe Image by traits and applies the Content gate", () => {
    const spec = LAB_SPECS.DESCRIBE_IMAGE;
    expect(labItemScore(spec, [4, 3, 2])).toBe(56);
    expect(labItemScore(spec, [0, 5, 5])).toBe(0);
  });

  it("applies the Form gate to writing tasks", () => {
    expect(labItemScore(LAB_SPECS.WRITE_ESSAY, [6, 0, 6, 2, 6, 2, 2])).toBe(0);
  });

  it("uses +1/-1 with a floor of 0 for multiple answers", () => {
    const spec = LAB_SPECS.MC_READING_MULTIPLE;
    expect(labItemScore(spec, [3, 1])).toBe(67);
    expect(labItemScore(spec, [1, 2])).toBe(0);
  });

  it("scores counts as a share of the maximum", () => {
    expect(labItemScore(LAB_SPECS.FILL_IN_THE_BLANKS_DROPDOWN, [3])).toBe(75);
    expect(labItemScore(LAB_SPECS.WRITE_FROM_DICTATION, [7])).toBe(70);
  });
});

describe("score lab averages", () => {
  it("gives 100 for every question type at its best and 0 at its worst", () => {
    for (const task of STANDARD_TASK_WEIGHTS) {
      expect(labAverages(extreme(true))[task.key], task.key).toBe(100);
      expect(labAverages(extreme(false))[task.key], task.key).toBe(0);
    }
  });

  it("starts strictly between the extremes", () => {
    const averages = Object.values(labAverages(initialLabValues()));
    const mean = averages.reduce((sum, average) => sum + average, 0) / averages.length;
    expect(mean).toBeGreaterThan(0);
    expect(mean).toBeLessThan(100);
  });
});

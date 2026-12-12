import { describe, expect, it } from "vitest";
import { LAB_SPECS } from "../../../../features/aboutPte/constants/labItems";
import { PTE_SCORE_EXAMPLES } from "../../../../features/aboutPte/constants/scoreConversion";
import { SKILLS, STANDARD_TASK_WEIGHTS } from "../../../../features/aboutPte/constants/scoringWeights";
import { labAverages, valuesAtLevel, valuesForTarget, type LabValues } from "../../../../features/aboutPte/utils/labScoring";

const MAX_GAP = 2;
const MOST_QUESTIONS = 10;

/** Stands in for the server with the formula it is seeded with: 10 to 90 per skill, Overall their mean. */
const overallOf = async (values: LabValues): Promise<number> => {
  const averages = labAverages(values);
  const skills = SKILLS.map((skill) => {
    const tasks = STANDARD_TASK_WEIGHTS.filter((task) => task[skill] > 0);
    const weight = tasks.reduce((sum, task) => sum + task[skill], 0);
    return 10 + (80 * tasks.reduce((sum, task) => sum + (task[skill] * averages[task.key]) / 100, 0)) / weight;
  });
  return Math.round(skills.reduce((sum, score) => sum + score, 0) / skills.length);
};

describe("score lab presets", () => {
  it.each(PTE_SCORE_EXAMPLES)("lands within %i ± 2 of the target Overall, asking only a few times", async (target) => {
    let asked = 0;
    const found = await valuesForTarget(target, (values) => { asked += 1; return overallOf(values); });

    expect(Math.abs((await overallOf(found)) - target)).toBeLessThanOrEqual(MAX_GAP);
    expect(asked).toBeLessThanOrEqual(MOST_QUESTIONS);
  });

  it("gives every question type a value for each of its controls, within the control's range", async () => {
    const values = await valuesForTarget(65, overallOf);
    for (const task of STANDARD_TASK_WEIGHTS) {
      const controls = LAB_SPECS[task.key].controls;
      expect(values[task.key]).toHaveLength(controls.length);
      controls.forEach((control, index) => {
        expect(values[task.key][index]).toBeGreaterThanOrEqual(0);
        expect(values[task.key][index]).toBeLessThanOrEqual(control.max);
      });
    }
  });

  it("never lets a gated trait fall to 0 and zero a whole item", () => {
    const values = valuesAtLevel(0.05);
    for (const task of STANDARD_TASK_WEIGHTS) {
      LAB_SPECS[task.key].controls.forEach((control, index) => {
        if (control.gate) expect(values[task.key][index]).toBeGreaterThanOrEqual(1);
      });
    }
  });

  it("answers better for a higher target", async () => {
    const low = await overallOf(await valuesForTarget(40, overallOf));
    const high = await overallOf(await valuesForTarget(75, overallOf));
    expect(high).toBeGreaterThan(low);
  });
});

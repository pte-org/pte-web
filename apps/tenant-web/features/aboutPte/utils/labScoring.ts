import { LAB_SPECS, labItemScore, type LabControl } from "../constants/labItems";
import { STANDARD_TASK_WEIGHTS } from "../constants/scoringWeights";
import { taskAverages } from "./scoringEngine";

/** Control values per question type (trait levels, counts, picks). */
export type LabValues = Record<string, number[]>;

export const labItemScores = (values: LabValues): Record<string, number> =>
  Object.fromEntries(STANDARD_TASK_WEIGHTS.map((task) => [task.key, labItemScore(LAB_SPECS[task.key], values[task.key])]));

/** One sample item per question type, so the type's average equals that item's score. */
export const labAverages = (values: LabValues): Record<string, number> =>
  taskAverages(Object.fromEntries(Object.entries(labItemScores(values)).map(([key, score]) => [key, [score]])));

const LEVEL_STEPS = 100;

/** A control at `level` (0–1) of its maximum. Wrong picks shrink as the level rises, and a gated trait never drops to 0. */
const controlAtLevel = (control: LabControl, level: number): number => {
  if (control.key === "wrongPicks") return Math.round(control.max * (1 - level));
  const value = Math.round(control.max * level);
  return control.gate ? Math.max(1, value) : value;
};

/** Every question type answered at the same share of its maximum: a steady candidate at that level. */
export const valuesAtLevel = (level: number): LabValues =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [task.key, LAB_SPECS[task.key].controls.map((control) => controlAtLevel(control, level))]),
  );

/**
 * The steady candidate whose Overall score lands closest to `target`; the lower level wins a tie. The level is found
 * by halving, so the server is asked about eight times, on the assumption that better answers never score lower.
 */
export const valuesForTarget = async (
  target: number, overallOf: (values: LabValues) => Promise<number | null>,
): Promise<LabValues> => {
  const gapAt = async (step: number): Promise<number> =>
    ((await overallOf(valuesAtLevel(step / LEVEL_STEPS))) ?? 0) - target;
  let low = 0;
  let high = LEVEL_STEPS;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((await gapAt(middle)) >= 0) high = middle;
    else low = middle + 1;
  }
  const closerBelow = low > 0 && Math.abs(await gapAt(low - 1)) <= Math.abs(await gapAt(low));
  return valuesAtLevel((closerBelow ? low - 1 : low) / LEVEL_STEPS);
};

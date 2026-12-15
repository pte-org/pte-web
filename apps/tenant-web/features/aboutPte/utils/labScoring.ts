import type { PublishedItemSample } from "@pte/api-client";
import { answerKeyScore, LAB_SPECS, READ_ALOUD_SAMPLE_WORDS, type LabControl } from "../constants/labItems";
import { STANDARD_TASK_WEIGHTS } from "../constants/scoringWeights";
import { scoredByServer, traitKeyOf, type ItemRules, type LabSpecs } from "./labRules";
import { taskAverages } from "./scoringEngine";

/** Control values per question type (trait levels, counts, picks). */
export type LabValues = Record<string, number[]>;

/** One sample item's score per question type; null while the server has not scored it. */
export type LabItemScores = Record<string, number | null>;

/** No control above its maximum, which the version in force may have lowered. */
export const clampValues = (values: LabValues, specs: LabSpecs): LabValues =>
  Object.fromEntries(
    Object.entries(values).map(([key, entries]) => [
      key,
      entries.map((value, index) => Math.min(value, specs[key].controls[index].max)),
    ]),
  );

/** The samples the server has to score; none for a type it has no rule for. */
export const labSamples = (values: LabValues, specs: LabSpecs, rules: ItemRules): PublishedItemSample[] =>
  STANDARD_TASK_WEIGHTS.flatMap(({ key }) => {
    const spec = specs[key];
    const rule = rules[key];
    if (!rule || !scoredByServer(spec, rule)) return [];
    const traitScores = Object.fromEntries(
      spec.controls.map((control, index) => [
        spec.rule === "single" ? rule.traits[0].key : traitKeyOf(control.key),
        values[key][index],
      ]),
    );
    const perWord = rule.traits.some((trait) => trait.max === null);
    return [{ taskType: key, traitScores, wordCount: perWord ? READ_ALOUD_SAMPLE_WORDS : null }];
  });

/** `scored` holds the server's score of each sample it was sent. */
export const labItemScores = (
  values: LabValues, specs: LabSpecs, rules: ItemRules, scored: Readonly<Record<string, number>> = {},
): LabItemScores =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map(({ key }) => [
      key,
      scoredByServer(specs[key], rules[key]) ? (scored[key] ?? null) : answerKeyScore(specs[key], values[key]),
    ]),
  );

/**
 * One sample item per question type, so the type's average equals that item's score. Null until every item has a
 * score: skills worked out without some of them would be wrong.
 */
export const labAverages = (itemScores: LabItemScores): Record<string, number> | null => {
  const entries = Object.entries(itemScores);
  if (entries.some(([, score]) => score === null)) return null;
  return taskAverages(Object.fromEntries(entries.map(([key, score]) => [key, [score as number]])));
};

const LEVEL_STEPS = 100;

/** A control at `level` (0–1) of its maximum. Wrong picks shrink as the level rises, and a gated trait never drops to 0. */
const controlAtLevel = (control: LabControl, level: number): number => {
  if (control.key === "wrongPicks") return Math.round(control.max * (1 - level));
  const value = Math.round(control.max * level);
  return control.gate ? Math.max(1, value) : value;
};

/** Every question type answered at the same share of its maximum: a steady candidate at that level. */
export const valuesAtLevel = (level: number, specs: LabSpecs = LAB_SPECS): LabValues =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [task.key, specs[task.key].controls.map((control) => controlAtLevel(control, level))]),
  );

/**
 * The steady candidate whose Overall score lands closest to `target`; the lower level wins a tie. The level is found
 * by halving, so the server is asked about eight times, on the assumption that better answers never score lower.
 */
export const valuesForTarget = async (
  target: number, overallOf: (values: LabValues) => Promise<number | null>, specs: LabSpecs = LAB_SPECS,
): Promise<LabValues> => {
  const gapAt = async (step: number): Promise<number> =>
    ((await overallOf(valuesAtLevel(step / LEVEL_STEPS, specs))) ?? 0) - target;
  let low = 0;
  let high = LEVEL_STEPS;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if ((await gapAt(middle)) >= 0) high = middle;
    else low = middle + 1;
  }
  const closerBelow = low > 0 && Math.abs(await gapAt(low - 1)) <= Math.abs(await gapAt(low));
  return valuesAtLevel((closerBelow ? low - 1 : low) / LEVEL_STEPS, specs);
};

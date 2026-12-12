import type { FormulaEvaluateRequest, FormulaEvaluateResponse, FormulaSum } from "@pte/api-client";
import { SKILLS, type SkillKey, type TaskWeight } from "../constants/scoringWeights";

/*
 * What this page sends to the platform to be scored and what it gets back. No score is computed here: the ACTIVE
 * skill score formula lives on the server.
 */

/** Item scores on the shared 0–100 scale, keyed by task type. */
export type ItemScores = Readonly<Record<string, readonly number[]>>;
export type Averages = Readonly<Record<string, number>>;

export interface ScaledScore {
  score: number | null;
  /** The range the formula gives with these weights; null until the server has answered. */
  scaleMin: number | null;
  scaleMax: number | null;
}

export interface SkillResult extends ScaledScore {
  /** Every Σ of the formula, task type by task type. */
  sums: FormulaSum[];
}

export interface ScoredResult {
  taskAverages: Record<string, number>;
  skills: Record<SkillKey, SkillResult>;
  overall: ScaledScore;
}

/** Task-type average: blanks are already 0 in the list; a type with no items is left out. */
export const taskAverages = (scores: ItemScores): Record<string, number> =>
  Object.fromEntries(
    Object.entries(scores)
      .filter(([, items]) => items.length > 0)
      .map(([key, items]) => [key, items.reduce((sum, item) => sum + item, 0) / items.length]),
  );

/** The four skills with the task types that carry weight for them and have an average. */
export const evaluateRequest = (tasks: readonly TaskWeight[], averages: Averages): FormulaEvaluateRequest => ({
  skills: SKILLS.map((skill) => ({
    skill,
    terms: tasks
      .filter((task) => task[skill] > 0 && averages[task.key] !== undefined)
      .map((task) => ({ taskType: task.key, weight: task[skill], average: averages[task.key] })),
  })),
});

const NO_SCORE: ScaledScore = { score: null, scaleMin: null, scaleMax: null };

const skillOf = (skill: SkillKey, response?: FormulaEvaluateResponse): SkillResult =>
  response?.skills.find((candidate) => candidate.skill === skill) ?? { ...NO_SCORE, sums: [] };

/** The server's answer beside the averages that were sent; every score is blank while there is no answer yet. */
export const scoredResult = (averages: Averages, response?: FormulaEvaluateResponse): ScoredResult => ({
  taskAverages: { ...averages },
  skills: {
    speaking: skillOf("speaking", response),
    writing: skillOf("writing", response),
    reading: skillOf("reading", response),
    listening: skillOf("listening", response),
  },
  overall: response?.overall ?? NO_SCORE,
});

/** IELTS and CEFR tables are Pearson's, for its 10–90 scale; a platform score on another scale cannot use them. */
export const isPteScale = ({ scaleMin, scaleMax }: ScaledScore): boolean => scaleMin === 10 && scaleMax === 90;

/** How far a ring or bar is filled: the score's place between the ends of its scale. */
export const scaleProgress = ({ score, scaleMin, scaleMax }: ScaledScore): { value: number | null; max: number } => {
  const floor = scaleMin ?? 0;
  const span = (scaleMax ?? 100) - floor;
  return { value: score === null ? null : score - floor, max: span > 0 ? span : 1 };
};

/** The server's formula text with the signs a reader knows. */
export const readableExpression = (expression: string): string =>
  expression.replace(/SUM\(/g, "Σ(").replace(/ \* /g, " × ").replace(/ - /g, " − ").replace(/ \/ /g, " ÷ ");

/** Trims floating noise for display, e.g. 12.750000001 → "12.75". */
export const formatNumber = (value: number | null): string => (value === null ? "—" : String(Math.round(value * 100) / 100));

/** The body of a Σ with one task type's weight and average put in for `w` and `avg`. */
export const filledBody = (body: string, weight: number, average: number): string =>
  readableExpression(body.replace(/\bavg\b/g, formatNumber(average)).replace(/\bw\b/g, formatNumber(weight)));

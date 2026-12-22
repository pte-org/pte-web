import type {
  ObjectiveRuleField, ObjectiveRuleParameters, RubricObjectiveRuleResponse, RubricTaskParameters,
} from "@pte/api-client";
import { OBJECTIVE_DEFAULT_POLICY, OBJECTIVE_FULL_SCORE, OBJECTIVE_POINT_DECIMALS } from "./versionConstants";

/** Every policy field with a value: the version's own choices over the default. */
export type ObjectivePolicy = { -readonly [K in keyof typeof OBJECTIVE_DEFAULT_POLICY]: NonNullable<ObjectiveRuleParameters[K]> };

const FIELDS: readonly ObjectiveRuleField[] = [
  "credit", "rightPoints", "wrongPoints", "caseSensitive", "wordOrder", "rightScore", "wrongScore", "rounding",
];
const FULL_SCORE = OBJECTIVE_FULL_SCORE;

/** The policy the draft scores this task type with. */
export const policyOf = (value: RubricTaskParameters): ObjectivePolicy => ({ ...OBJECTIVE_DEFAULT_POLICY, ...value.objectiveRule });

/** Only the fields that differ from the default; null when the policy is the default. */
function compact(policy: ObjectivePolicy): ObjectiveRuleParameters | null {
  const changed = FIELDS.filter((field) => policy[field] !== OBJECTIVE_DEFAULT_POLICY[field]);
  return changed.length ? Object.fromEntries(changed.map((field) => [field, policy[field]])) : null;
}

/** What a read version sends back: its own policy fields, nothing while it keeps the default. */
export function storedPolicy(rule: RubricObjectiveRuleResponse | null): ObjectiveRuleParameters | null {
  if (!rule || rule.pearsonDefault !== false) return null;
  return compact({
    credit: rule.credit ?? OBJECTIVE_DEFAULT_POLICY.credit,
    rightPoints: rule.rightPoints ?? OBJECTIVE_DEFAULT_POLICY.rightPoints,
    wrongPoints: rule.wrongPoints ?? OBJECTIVE_DEFAULT_POLICY.wrongPoints,
    caseSensitive: rule.caseSensitive ?? OBJECTIVE_DEFAULT_POLICY.caseSensitive,
    wordOrder: rule.wordOrder ?? OBJECTIVE_DEFAULT_POLICY.wordOrder,
    rightScore: rule.rightScore ?? OBJECTIVE_DEFAULT_POLICY.rightScore,
    wrongScore: rule.wrongScore ?? OBJECTIVE_DEFAULT_POLICY.wrongScore,
    rounding: rule.rounding ?? OBJECTIVE_DEFAULT_POLICY.rounding,
  });
}

/** Writes the policy back, sending only what differs from the default. */
export function withPolicy(value: RubricTaskParameters, policy: ObjectivePolicy | null): RubricTaskParameters {
  const own = policy ? compact(policy) : null;
  const next: RubricTaskParameters = { ...value };
  if (own) next.objectiveRule = own;
  else delete next.objectiveRule;
  return next;
}

export const isDefaultPolicy = (value: RubricTaskParameters): boolean => !value.objectiveRule;

export const wholeScoreValid = (score: number, max: number): boolean => Number.isInteger(score) && score >= 0 && score <= max;

/** Single-choice scores: whole numbers 0-100, the wrong one not above the right one (the server's rule). */
export const singleScoresValid = (policy: ObjectivePolicy): boolean =>
  wholeScoreValid(policy.rightScore, FULL_SCORE) && wholeScoreValid(policy.wrongScore, FULL_SCORE)
  && policy.wrongScore <= policy.rightScore;

/** The points of a unit: 0 or more, with at most two decimals (the server's rule). */
export const pointsValid = (points: number): boolean =>
  Number.isFinite(points) && points >= 0 && Number(points.toFixed(OBJECTIVE_POINT_DECIMALS)) === points;

/** A fully right answer scores the points of a right unit, so above 100 the rule could not be used. */
export const choicePointsTooHigh = (policy: ObjectivePolicy): boolean => policy.rightPoints > FULL_SCORE;

/** Points the server takes: both valid and a right unit worth at most 100. */
export const choicePointsValid = (policy: ObjectivePolicy): boolean =>
  pointsValid(policy.rightPoints) && pointsValid(policy.wrongPoints) && !choicePointsTooHigh(policy);

// As the server rounds: a tiny nudge keeps an exact half (12.5) from reading as 12.4999… or 12.5000…1 in binary.
const rounded = (value: number, policy: ObjectivePolicy): number =>
  // Scores are never negative; the floor also keeps 0.5 rounded down from reading as -0.
  Math.max(0, policy.rounding === "HALF_DOWN" ? Math.ceil(value - 0.5 - 1e-9) : Math.round(value + 1e-9));

/** Right units without a penalty, as the server's `partial`: each right unit earns its points out of `total`. */
const partial = (earned: number, total: number, policy: ObjectivePolicy): number => {
  if (policy.credit === "ALL_OR_NOTHING") return earned >= total ? FULL_SCORE : 0;
  return rounded((policy.rightPoints * Math.max(earned, 0)) / total, policy);
};

/**
 * The item score of the screen's worked example under a policy, computed as the server scorers do: 3 right options
 * with 2 right and 1 wrong chosen; 5 paragraphs put as 1-2-4-3-5; 4 gaps with 3 right; a 5-word sentence with 4
 * words right and two of them swapped (3 in order).
 */
export function exampleScore(family: string, policy: ObjectivePolicy): number {
  switch (family) {
    case "CHOICES":
    case "WORD_CHOICES":
      if (policy.credit === "ALL_OR_NOTHING") return 0;
      return rounded(Math.max(policy.rightPoints * 2 - policy.wrongPoints, 0) / 3, policy);
    case "ORDER":
      return partial(1, 4, policy);
    case "GAPS":
    case "TYPED_GAPS":
      return partial(3, 4, policy);
    case "DICTATION":
      return partial(policy.wordOrder === "ANY_ORDER" ? 4 : 3, 5, policy);
    default:
      return policy.rightScore;
  }
}

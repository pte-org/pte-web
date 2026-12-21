import type {
  ObjectiveRuleField, ObjectiveRuleParameters, RubricObjectiveRuleResponse, RubricTaskParameters,
} from "@pte/api-client";
import { OBJECTIVE_DEFAULT_POLICY, OBJECTIVE_FULL_SCORE } from "./versionConstants";

/** Every policy field with a value: the version's own choices over the default. */
export type ObjectivePolicy = { -readonly [K in keyof typeof OBJECTIVE_DEFAULT_POLICY]: NonNullable<ObjectiveRuleParameters[K]> };

const FIELDS: readonly ObjectiveRuleField[] = [
  "credit", "wrongPenalty", "orderUnit", "caseSensitive", "wordOrder", "rightScore", "wrongScore",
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
    wrongPenalty: rule.wrongPenalty ?? OBJECTIVE_DEFAULT_POLICY.wrongPenalty,
    orderUnit: rule.orderUnit ?? OBJECTIVE_DEFAULT_POLICY.orderUnit,
    caseSensitive: rule.caseSensitive ?? OBJECTIVE_DEFAULT_POLICY.caseSensitive,
    wordOrder: rule.wordOrder ?? OBJECTIVE_DEFAULT_POLICY.wordOrder,
    rightScore: rule.rightScore ?? OBJECTIVE_DEFAULT_POLICY.rightScore,
    wrongScore: rule.wrongScore ?? OBJECTIVE_DEFAULT_POLICY.wrongScore,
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

export const penaltyValid = (penalty: number, max: number): boolean => Number.isInteger(penalty) && penalty >= 0 && penalty <= max;

/** Single-choice scores: whole numbers 0-100, the wrong one not above the right one (the server's rule). */
export const singleScoresValid = (policy: ObjectivePolicy): boolean =>
  penaltyValid(policy.rightScore, FULL_SCORE) && penaltyValid(policy.wrongScore, FULL_SCORE)
  && policy.wrongScore <= policy.rightScore;

const share = (earned: number, total: number, policy: ObjectivePolicy): number => {
  if (policy.credit === "ALL_OR_NOTHING") return earned >= total ? FULL_SCORE : 0;
  return Math.round((FULL_SCORE * Math.max(earned, 0)) / total);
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
      return policy.credit === "ALL_OR_NOTHING" ? 0 : share(2 - policy.wrongPenalty, 3, policy);
    case "ORDER":
      if (policy.orderUnit === "ALL_OR_NOTHING") return 0;
      return policy.orderUnit === "POSITIONS" ? share(3, 5, policy) : share(1, 4, policy);
    case "GAPS":
    case "TYPED_GAPS":
      return share(3, 4, policy);
    case "DICTATION":
      return share(policy.wordOrder === "ANY_ORDER" ? 4 : 3, 5, policy);
    default:
      return policy.rightScore;
  }
}

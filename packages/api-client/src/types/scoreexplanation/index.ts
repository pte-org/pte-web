// Mirrors pte-api's ScoreExplanationResponse (com.pte.reporting.internal.dto.response) and the public scoring
// views it embeds (com.pte.scoring.dto.response, com.pte.scoring.rubric.ScoreTrace). Every number is the
// server's; BigDecimal fields arrive as JSON numbers.
import type { RubricFormBandResponse } from "../scoringrubric";
import type { FormulaBlock, ScoreRounding } from "../skillformula";

/** How an answer's item score can be explained (`ItemTraceKind`). */
export type ItemTraceKind =
  | "RUBRIC"
  | "LEGACY_NO_TRACE"
  | "EXAMINER_SCORE"
  | "OBJECTIVE"
  | "UNSCORED"
  | "NOT_SCORED"
  | "TRACE_UNAVAILABLE";

export type ItemScoreSource = "AI" | "EXAMINER" | "OBJECTIVE";

/** One trait's share of an item score: points achieved out of its maximum. */
export interface TraitContributionResponse {
  key: string;
  achieved: number;
  max: number;
}

/** How an item score was reached: unrounded percentage, rounded score, the gate that zeroed it (if any). */
export interface ScoreTraceResponse {
  itemScore: number;
  rawPercent: number;
  gateTriggeredBy: string | null;
  contributions: TraitContributionResponse[];
  /** The task type's own formula when it gave the score; null or absent for `Σ achieved / Σ maximum × 100`. */
  formula?: FormulaBlock[] | null;
  /** Null in a trace stored before 2026-12-13, which was rounded half up. */
  rounding?: ScoreRounding | null;
}

/** Parameters of one task type in the pinned (ACTIVE or RETIRED) rubric version. */
export interface TaskTypeParametersResponse {
  taskType: string;
  formBands: RubricFormBandResponse[] | null;
  gateEnabled: Record<string, boolean>;
  azureMappingVersion: string | null;
  /** Null when the task type has no Azure-scored trait. */
  azureMappingCalibrated: boolean | null;
  azureMappingLabel: string | null;
}

/** The pinned rubric version's parameters for the task types of one attempt; never a draft. */
export interface RubricParametersResponse {
  versionPublicId: string;
  versionNo: number;
  status: string;
  catalogVersion: number;
  taskTypes: TaskTypeParametersResponse[];
}

/** One answer's item score and how it was reached; `trace` is set only for kind RUBRIC. */
export interface ItemExplanationResponse {
  answerPublicId: string;
  taskType: string;
  section: string | null;
  scoreSource: ItemScoreSource | string | null;
  itemScore: number | null;
  traceKind: ItemTraceKind | string;
  traitScores: Record<string, number> | null;
  wordCount: number | null;
  rubricVersionPublicId: string | null;
  objectiveRuleCode: string | null;
  trace: ScoreTraceResponse | null;
}

/** A task type's average: `sum / (scoredCount + blankCount)`; blanks count as 0. */
export interface TaskTypeAverageResponse {
  taskType: string;
  scoredCount: number;
  blankCount: number;
  sum: number;
  average: number;
}

/** A weighted task type in a skill's sum; `excluded` terms have no average and are left out of both sums. */
export interface SkillTermResponse {
  taskType: string;
  weight: number;
  average: number | null;
  contribution: number | null;
  excluded: boolean;
}

/** The body of one Σ evaluated for one task type. */
export interface FormulaSumValue {
  taskType: string;
  weight: number;
  average: number;
  value: number | null;
}

/** One Σ of the formula: its body as text, one value per task type and the total (null if unknown). */
export interface FormulaSum {
  expression: string;
  values: FormulaSumValue[];
  total: number | null;
}

/**
 * A skill's (or Overall's) chain: every Σ of the formula in `sums` and the value before rounding in `scaledScore`;
 * Overall lists the four skills' unrounded values in `inputs`. `weightedSum`, `ratio` and the terms' contributions
 * belong to reports published when the formula was built into the code, and are null otherwise.
 */
export interface SkillExplanationResponse {
  skill: string;
  score: number | null;
  sufficientData: boolean;
  weightedSum: number | null;
  totalWeight: number | null;
  ratio: number | null;
  scaledScore: number | null;
  terms: SkillTermResponse[];
  sums?: FormulaSum[];
  inputs?: Record<string, number | null>;
  /** The range the formula gives with the template's weights, for display. */
  scaleMin?: number | null;
  scaleMax?: number | null;
}

/** Every step from trait scores to the skill scores of one attempt, for its Host or assigned Examiner. */
export interface ScoreExplanationResponse {
  attemptPublicId: string;
  sessionPublicId: string;
  published: boolean;
  publishedAt: string | null;
  /** 1 or 2 for a published snapshot; null when recomputed live for an unpublished attempt. */
  schemaVersion: number | null;
  traceAvailable: boolean;
  includesUnselectedAiScores: boolean;
  examDefinitionPublicId: string | null;
  examDefinitionVersion: number | null;
  /** The template's display name; null when it can no longer be found. */
  examDefinitionName?: string | null;
  rubricVersionPublicId: string | null;
  /** Present only when the pinned version is ACTIVE or RETIRED. */
  rubricParameters: RubricParametersResponse | null;
  items: ItemExplanationResponse[];
  taskTypeAverages: TaskTypeAverageResponse[];
  skills: SkillExplanationResponse[];
  /** Null when the exam did not test all four skills. */
  overall: SkillExplanationResponse | null;
}

/**
 * Task-type averages (0-100) to turn into skill and Overall scores with a platform template's weights (vendor
 * simulator). Without `templatePublicId` the ACTIVE template is used; a task type left out is excluded.
 */
export interface ScoreSimulationRequest {
  templatePublicId?: string;
  taskTypeAverages: Record<string, number>;
  /** A formula version to try; the ACTIVE one when left out. */
  formulaVersionPublicId?: string;
}

/** Simulated scores from the aggregation that scores real attempts; `overall` is null unless all four skills are weighted. */
export interface ScoreSimulationResponse {
  templatePublicId: string;
  templateName: string;
  templateVersion: number;
  skills: SkillExplanationResponse[];
  overall: SkillExplanationResponse | null;
  formulaVersionNo: number;
  formulaExpression: string;
  formulaRounding: ScoreRounding;
}

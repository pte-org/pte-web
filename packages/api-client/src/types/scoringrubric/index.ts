// Mirrors pte-api's com.pte.scoring.internal.rubric.dto records (vendor-only read API of the platform rubric).
// Structure and level descriptions come from the code catalog; numbers come from the rubric version row.

import type { FormulaBlock, FormulaErrorResponse, ScoreRounding } from "../skillformula";

export type RubricVersionStatus = "DRAFT" | "PENDING" | "ACTIVE" | "REJECTED" | "RETIRED";
export interface SimulationTextMetrics {
  wordCount: number;
  sentenceCount: number;
  allCaps: boolean;
  punctuationPresent: boolean;
  bulletOnly: boolean;
}

export interface RubricSimulationRequest {
  taskType: string;
  rubricVersionPublicId?: string;
  traitScores: Record<string, number>;
  textMetrics?: SimulationTextMetrics;
  wordCount?: number;
}

export interface RubricSimulationResponse {
  rubricVersionPublicId: string;
  rawScore: number;
  formBand: number | null;
  scoreTrace: import("../scoreexplanation").ScoreTraceResponse;
  /**
   * The two sums the percentage is divided from (Σ achieved, Σ maximum). Null when a gate zeroed the
   * item, since the scorer stops before adding up; absent from an older server.
   */
  totalAchieved?: number | null;
  totalMax?: number | null;
}
export type RubricTraitSource = "AI_LLM" | "AZURE" | "MECHANICAL" | "OBJECTIVE";

/** The Score Guide's description of one trait level, quoted in English. */
export interface RubricLevelResponse {
  level: number;
  text: string;
}

/** One trait; `maxScore` is null for a per-word scale (Read Aloud Content), whose maximum is the word count. */
export interface RubricTraitDetailsResponse {
  key: string;
  displayNameVi: string;
  displayNameEn: string;
  maxScore: number | null;
  perWord: boolean;
  source: RubricTraitSource | string;
  /** The version's level texts; {@link pearsonLevels} are the Score Guide's. */
  levels: RubricLevelResponse[];
  pearsonLevels?: RubricLevelResponse[];
  /** Whether a version may change the number of levels. */
  scaleEditable?: boolean;
  thresholdKind?: RubricThresholdKind | string;
  /** Minimum of levels 1..N (Azure score or % words in sequence); empty when no formula bands the trait. */
  thresholds?: number[];
  pearsonThresholds?: number[];
}

export type RubricThresholdKind = "NONE" | "AZURE_SCORE" | "SEQUENCE_PERCENT";

/** A gate trait: when enabled, a 0 on this trait zeroes the whole item. */
export interface RubricGateTraitResponse {
  traitKey: string;
  enabled: boolean;
}

/** A word-count range (inclusive) and the Form score it earns. */
export interface RubricFormBandResponse {
  minWords: number;
  maxWords: number;
  band: number;
}

/** How an answer-key task type is scored, for display. */
/** How an answer-key rule gives part of an item: per right unit, or only when the whole answer is right. */
export type ObjectiveCredit = "PARTIAL" | "ALL_OR_NOTHING";
/** Whether dictated words must keep the reference order. */
export type ObjectiveWordOrder = "IN_ORDER" | "ANY_ORDER";
/** A policy field a rule family lets a version change (its key in `objectiveRule`). */
export type ObjectiveRuleField =
  | "credit" | "rightPoints" | "wrongPoints" | "caseSensitive" | "wordOrder" | "rightScore" | "wrongScore" | "rounding";

/**
 * An answer-key rule in one version: its family (`code`), the policy it scores with, that policy in words, and the
 * fields the family lets an editor change. The policy fields are absent from an older server.
 */
export interface RubricObjectiveRuleResponse {
  code: string;
  descriptionVi: string;
  descriptionEn?: string;
  editableFields?: ObjectiveRuleField[];
  credit?: ObjectiveCredit;
  /**
   * Points of a right unit (selection, adjacent paragraph pair, gap or dictated word), shared out over the units of a
   * fully right answer (`rightPoints × right ÷ units`). Multiple choice and highlighted words also take `wrongPoints`
   * off per wrong selection (`max(rightPoints × right − wrongPoints × wrong, 0) ÷ right answers`).
   */
  rightPoints?: number;
  wrongPoints?: number;
  caseSensitive?: boolean;
  wordOrder?: ObjectiveWordOrder;
  /** Single choice: the item score (0-100) of the right option and of a wrong one; a missing answer scores 0. */
  rightScore?: number;
  wrongScore?: number;
  /** Every family but single choice: how a partly right answer rounds to a whole item score. */
  rounding?: ScoreRounding;
  /** True while the version scores with the default (Pearson) policy. */
  pearsonDefault?: boolean;
}

/** The policy fields a version changed; a field left out keeps the default. */
export interface ObjectiveRuleParameters {
  credit?: ObjectiveCredit;
  rightPoints?: number;
  wrongPoints?: number;
  caseSensitive?: boolean;
  wordOrder?: ObjectiveWordOrder;
  rightScore?: number;
  wrongScore?: number;
  rounding?: ScoreRounding;
}

/** The lowest Azure score (0-100, inclusive) that earns a band of Pronunciation or Oral Fluency. */
export interface AzureBandThresholdResponse {
  band: number;
  minAzureScore: number;
}

/**
 * The Azure-to-Pearson band table a version uses. While `calibrated` is false, `label` carries the
 * "not calibrated against human-rater data" notice that must be shown next to the table.
 */
export interface AzureMappingResponse {
  version: string;
  calibrated: boolean;
  label: string | null;
  pronunciationInput: string | null;
  oralFluencyInput: string | null;
  pronunciationBands: AzureBandThresholdResponse[];
  oralFluencyBands: AzureBandThresholdResponse[];
}

/**
 * One task type's rubric in one rubric version. `formBands`, `objectiveRule` and `azureMapping`
 * are null when they do not apply to the task type.
 */
export interface TaskTypeRubricResponse {
  taskType: string;
  skills: string[];
  versionPublicId: string;
  versionNo: number;
  catalogVersion: number;
  traits: RubricTraitDetailsResponse[];
  gates: RubricGateTraitResponse[];
  formBands: RubricFormBandResponse[] | null;
  objectiveRule: RubricObjectiveRuleResponse | null;
  azureMapping: AzureMappingResponse | null;
  /** The task type's own item score formula; null or absent for the default `Σ achieved / Σ maximum × 100`. */
  itemFormula?: FormulaBlock[] | null;
  /** How the formula's result becomes the item score; absent from an older server, which rounds half up. */
  itemRounding?: ScoreRounding;
}

/** A rubric version's metadata (its parameters are read per task type). */
export interface RubricVersionResponse {
  lockVersion?: number;
  publicId: string;
  versionNo: number;
  status: RubricVersionStatus | string;
  catalogVersion: number;
  authorUserPublicId: string | null;
  approverUserPublicId: string | null;
  rejectionReason: string | null;
  submittedAt: string | null;
  decidedAt: string | null;
  activatedAt: string | null;
  retiredAt: string | null;
  /** When the version was made and last changed; null only in an answer to a change, which carries no names either. */
  createdAt?: string | null;
  updatedAt?: string | null;
  /** Who last changed it (the author for a version nobody changed since). */
  updatedByUserPublicId?: string | null;
  authorName?: string | null;
  updatedByName?: string | null;
}

export interface RubricTaskParameters {
  traitScales: Record<string, number | "PER_WORD">;
  formBands: RubricFormBandResponse[] | null;
  gateEnabled: Record<string, boolean>;
  /** Level texts per trait (index = level); omitted when the version keeps Pearson's. */
  levelTexts?: Record<string, string[]>;
  /** Thresholds of levels 1..N per trait; omitted when the version keeps the defaults. */
  levelThresholds?: Record<string, number[]>;
  /** Omitted for the default formula. A variable is `score:<TRAIT>` or `max:<TRAIT>`. */
  itemFormula?: FormulaBlock[];
  /** Omitted for half up. */
  itemRounding?: ScoreRounding;
  /** An answer-key task type's rule policy; omitted while it keeps the default. */
  objectiveRule?: ObjectiveRuleParameters;
}

/** Checks a formula being written against the task's parameters as the editor has them. */
export interface ItemFormulaCheckRequest {
  taskType: string;
  /** Null checks the default formula. */
  blocks: FormulaBlock[] | null;
  taskParameters: RubricTaskParameters;
  /** One set of trait points to work the score out for. */
  sample?: { traitScores: Record<string, number>; wordCount: number | null };
}

/** Trait points the formula cannot be used for, one example of each kind. */
export interface ItemFormulaViolation {
  code: string;
  traitScores: Record<string, number>;
  wordCount: number | null;
}

export interface ItemFormulaCheckResponse {
  valid: boolean;
  errors: FormulaErrorResponse[];
  violations: ItemFormulaViolation[];
  /** The lowest and highest results before rounding; null when the blocks do not make a formula. */
  minValue: number | null;
  maxValue: number | null;
  expression: string | null;
  /** `gate` is the trait whose 0 zeroed the item. Null when no sample was asked for or it could not be scored. */
  sample: { itemScore: number; gate: string | null } | null;
}

/** One trait of the version in force: `max` is null for a trait scored per word; a 0 on a `gate` zeroes the item. */
export interface PublishedItemTrait {
  key: string;
  max: number | null;
  gate: boolean;
}

/** How the version in force scores one trait-scored task type. */
export interface PublishedItemRule {
  taskType: string;
  traits: PublishedItemTrait[];
  /** Null for the default formula. */
  formula: FormulaBlock[] | null;
  rounding: ScoreRounding;
}

/** Made-up points for one item; `wordCount` only for a task type with a trait scored per word. */
export interface PublishedItemSample {
  taskType: string;
  traitScores: Record<string, number>;
  wordCount: number | null;
}

export interface PublishedItemScore {
  taskType: string;
  itemScore: number;
  /** The trait whose 0 zeroed the item; null when the formula gave the score. */
  gate: string | null;
}

export interface RubricParametersDocument {
  azureBandMappingVersion: number;
  taskTypes: Record<string, RubricTaskParameters>;
}
export interface RubricWriteRequest { parameters: RubricParametersDocument; expectedLockVersion?: number }
export interface RubricStatusRequest {
  action: "SUBMIT" | "ACTIVATE" | "REJECT" | "DISCARD";
  /** Read for REJECT only. */
  reason?: string;
  expectedActiveVersionPublicId?: string;
  confirmedDiffDigest?: string;
}
export interface RubricDiffResponse {
  expectedActiveVersionPublicId: string;
  diffDigest: string;
  changes: { path: string; beforeValue: string | null; afterValue: string | null }[];
}
export interface RubricActivationAuditResponse {
  publicId: string;
  versionPublicId: string;
  previousActivePublicId: string | null;
  actorUserPublicId: string;
  activatedAt: string;
  diffSummary: string | null;
}

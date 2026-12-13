/** Matches `FormulaBlock`: one block of the skill score formula as the admin arranges it. */
export type FormulaBlockType = "NUMBER" | "OPERATOR" | "VARIABLE" | "GROUP" | "SUM";

export interface FormulaBlock {
  type: FormulaBlockType;
  /** The number, the operator (`+ - * /`) or the variable name (`w`, `avg`); null for `( )` and Σ. */
  value: string | null;
  /** What sits inside `( )` or Σ; null for the other blocks. */
  children: FormulaBlock[] | null;
}

export type ScoreRounding = "HALF_UP" | "HALF_EVEN" | "FLOOR" | "CEILING";

export type SkillFormulaStatus = "DRAFT" | "PENDING" | "ACTIVE" | "REJECTED" | "RETIRED";

/** Matches `SkillFormulaVersionResponse`; `scaleMin`/`scaleMax` are null when the formula gives no score at all. */
export interface SkillFormulaVersionResponse {
  publicId: string;
  versionNo: number;
  name: string;
  status: SkillFormulaStatus;
  blocks: FormulaBlock[];
  expression: string;
  rounding: ScoreRounding;
  scaleMin: number | null;
  scaleMax: number | null;
  lockVersion: number;
  authorUserPublicId: string | null;
  authorName: string | null;
  updatedByUserPublicId: string | null;
  updatedByName: string | null;
  approverUserPublicId: string | null;
  approverName: string | null;
  submittedAt: string | null;
  decidedAt: string | null;
  activatedAt: string | null;
  retiredAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface FormulaPreviewRequest {
  blocks: FormulaBlock[];
  rounding: ScoreRounding;
}

/** `blockPath` is the child indexes from the top level joined by dots; empty for the formula as a whole. */
export interface FormulaErrorResponse {
  blockPath: string;
  code: string;
}

export interface FormulaPreviewResponse {
  valid: boolean;
  errors: FormulaErrorResponse[];
  expression: string | null;
  scaleMin: number | null;
  scaleMax: number | null;
}

/** A new draft, built from nothing or copied from another version. */
export interface FormulaCreateRequest {
  /** Required, up to 150 characters; two versions may share a name. */
  name: string;
  blocks: FormulaBlock[];
  rounding: ScoreRounding;
}

export interface FormulaUpdateRequest {
  name: string;
  blocks: FormulaBlock[];
  rounding: ScoreRounding;
  lockVersion: number;
}

export type FormulaStatusRequest =
  | { target: "PENDING" }
  | { target: "ACTIVE"; expectedActiveVersionPublicId: string; lockVersion: number }
  | { target: "REJECTED" };

/** The formula in force, readable without signing in. */
export interface ActiveSkillFormulaResponse {
  versionNo: number;
  blocks: FormulaBlock[];
  expression: string;
  rounding: ScoreRounding;
  scaleMin: number | null;
  scaleMax: number | null;
}

/** Weights and task-type averages of exactly four skills, to score with the ACTIVE formula. */
export interface FormulaEvaluateRequest {
  skills: {
    skill: string;
    terms: { taskType: string; weight: number; average: number }[];
  }[];
}

/** A null score means there is not enough data; each scale is for the weights that were sent. */
export interface FormulaEvaluateResponse {
  expression: string;
  rounding: ScoreRounding;
  skills: {
    skill: string;
    score: number | null;
    scaleMin: number | null;
    scaleMax: number | null;
    sums: {
      expression: string;
      values: { taskType: string; weight: number; average: number; value: number | null }[];
      total: number | null;
    }[];
  }[];
  overall: { score: number | null; scaleMin: number | null; scaleMax: number | null };
}

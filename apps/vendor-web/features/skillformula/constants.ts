import type { BadgeVariant } from "@pte/ui";
import type { ScoreRounding, SkillFormulaStatus } from "@pte/api-client";

export const SKILL_FORMULA_BASE_PATH = "/admin/scoring-rubric";

export const SKILL_FORMULA_NEW_HREF = `${SKILL_FORMULA_BASE_PATH}/skill-formula/new`;
export const skillFormulaHref = (id: string): string =>
  `${SKILL_FORMULA_BASE_PATH}/skill-formula/${encodeURIComponent(id)}`;
export const skillFormulaEditHref = (id: string): string => `${skillFormulaHref(id)}/edit`;

export const SKILL_FORMULA_QUERY_KEYS = {
  all: ["skillFormula"] as const,
  versions: () => [...SKILL_FORMULA_QUERY_KEYS.all, "versions"] as const,
  version: (id: string) => [...SKILL_FORMULA_QUERY_KEYS.all, "version", id] as const,
  preview: (request: string) => [...SKILL_FORMULA_QUERY_KEYS.all, "preview", request] as const,
};

/** The two tabs of the scoring criteria page; the choice is remembered for this browser tab. */
export const CRITERIA_TABS = ["items", "skill"] as const;
export type CriteriaTab = (typeof CRITERIA_TABS)[number];
export const CRITERIA_TAB_STATE = "criteria-tab";

export const FORMULA_STATUS_VARIANTS: Record<SkillFormulaStatus, BadgeVariant> = {
  DRAFT: "warning",
  PENDING: "info",
  ACTIVE: "success",
  REJECTED: "danger",
  RETIRED: "neutral",
};

export const ROUNDING_OPTIONS: readonly ScoreRounding[] = ["HALF_UP", "HALF_EVEN", "FLOOR", "CEILING"];

/** The server's limits, checked while editing so a wrong drop is refused on the spot. */
export const FORMULA_LIMITS = {
  maxBlocks: 60,
  /** How many `( )` and Σ may sit inside one another. */
  maxDepth: 4,
  maxNumberIntegerDigits: 12,
  maxNumberDecimals: 4,
  maxName: 150,
} as const;

export const OPERATORS = ["+", "-", "*", "/"] as const;
export const VARIABLES = ["w", "avg"] as const;

/** How an operator is written on screen. */
export const OPERATOR_SIGNS: Record<string, string> = { "+": "+", "-": "−", "*": "×", "/": "÷" };

export const PREVIEW_DELAY_MS = 300;

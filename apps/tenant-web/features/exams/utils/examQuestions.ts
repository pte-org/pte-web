import type { ExamCompositionResponse, ExamPreviewItem } from "@pte/api-client";
import { CEFR_LEVELS } from "./cefrTargets";

export const UNCLASSIFIED = "UNCLASSIFIED";

const SKILL_ORDER = ["SPEAKING", "WRITING", "READING", "LISTENING"];
const LEVEL_ORDER: readonly string[] = [...CEFR_LEVELS, UNCLASSIFIED];

/** A gap in a passage: {{0}}, {{1}}… or a run of underscores in older questions. */
const GAP_PATTERN = /\{\{\s*\d*\s*\}\}|_{3,}/;

export type QuestionStatusFilter = "" | "ISSUES" | "REPORTED";

export interface QuestionFilters {
  skill: string;
  taskType: string;
  cefr: string;
  status: QuestionStatusFilter;
  search: string;
}

export const NO_FILTERS: QuestionFilters = {
  skill: "",
  taskType: "",
  cefr: "",
  status: "",
  search: "",
};

export interface CefrCell {
  level: string;
  actual: number;
  /** Null when there is nothing to compare with: no stored plan, or questions without a level. */
  quota: number | null;
}

export interface CefrRow {
  skill: string;
  cells: CefrCell[];
  total: number;
}

export interface CefrMatrix {
  levels: string[];
  rows: CefrRow[];
  hasPlan: boolean;
  /** Planned questions that are missing at their level. */
  offPlan: number;
  /** Share of each level in the whole exam, in the order of `levels`. */
  shares: CefrShare[];
}

export interface CefrShare {
  level: string;
  /** Whole percent; the shares of an exam add up to 100. */
  actual: number;
  /** Percent the exam's own template asks for; null when it sets no mix or for questions without a level. */
  target: number | null;
}

export const levelOf = (item: ExamPreviewItem): string => item.cefrLevel ?? UNCLASSIFIED;

export const issuesOf = (item: ExamPreviewItem): NonNullable<ExamPreviewItem["issues"]> =>
  item.issues ?? [];

const byOrder =
  (order: readonly string[]) =>
  (left: string, right: string): number => {
    const rank = (value: string): number => (order.includes(value) ? order.indexOf(value) : order.length);
    return rank(left) - rank(right) || left.localeCompare(right);
  };

export const skillsOf = (items: ExamPreviewItem[]): string[] =>
  [...new Set(items.map((item) => item.section))].sort(byOrder(SKILL_ORDER));

export const levelsOf = (items: ExamPreviewItem[]): string[] =>
  [...new Set(items.map(levelOf))].sort(byOrder(LEVEL_ORDER));

export const sortItems = (items: ExamPreviewItem[]): ExamPreviewItem[] =>
  [...items].sort((left, right) => left.orderIndex - right.orderIndex);

/** Whole percents that add up to 100: the leftover points go to the largest remainders. */
export const wholePercents = (counts: number[]): number[] => {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);
  const exact = counts.map((count) => (count * 100) / total);
  const percents = exact.map(Math.floor);
  const leftover = 100 - percents.reduce((sum, percent) => sum + percent, 0);
  exact
    .map((value, index) => ({ index, remainder: value - percents[index] }))
    .sort((left, right) => right.remainder - left.remainder || left.index - right.index)
    .slice(0, leftover)
    .forEach(({ index }) => {
      percents[index] += 1;
    });
  return percents;
};

/** Compares how the questions spread over CEFR levels now with what the exam was built to contain. */
export const buildCefrMatrix = (
  items: ExamPreviewItem[],
  composition: ExamCompositionResponse | null | undefined,
): CefrMatrix => {
  const quotas = composition?.cefrQuotaBySkill ?? {};
  const hasPlan = Object.keys(quotas).length > 0;
  const plannedLevels = Object.values(quotas).flatMap((quota) => Object.keys(quota));
  const target = composition?.cefrTarget ?? {};
  const levels = [...new Set([...levelsOf(items), ...plannedLevels, ...Object.keys(target)])].sort(byOrder(LEVEL_ORDER));
  const skills = [...new Set([...skillsOf(items), ...Object.keys(quotas)])].sort(byOrder(SKILL_ORDER));

  const rows = skills.map((skill): CefrRow => {
    const ofSkill = items.filter((item) => item.section === skill);
    return {
      skill,
      total: ofSkill.length,
      cells: levels.map((level) => ({
        level,
        actual: ofSkill.filter((item) => levelOf(item) === level).length,
        quota: hasPlan && level !== UNCLASSIFIED ? (quotas[skill]?.[level] ?? 0) : null,
      })),
    };
  });
  const offPlan = rows
    .flatMap((row) => row.cells)
    .reduce((sum, cell) => sum + Math.max(0, (cell.quota ?? 0) - cell.actual), 0);
  const percents = wholePercents(
    levels.map((level) => items.filter((item) => levelOf(item) === level).length),
  );
  const hasTarget = Object.keys(target).length > 0;
  const shares = levels.map((level, index) => ({
    level,
    actual: percents[index],
    target: hasTarget && level !== UNCLASSIFIED ? (target[level] ?? 0) : null,
  }));
  return { levels, rows, hasPlan, offPlan, shares };
};

export interface FallbackGroup {
  taskTypeKey: string;
  wanted: string;
  used: string;
  count: number;
}

export const groupFallbacks = (
  composition: ExamCompositionResponse | null | undefined,
): FallbackGroup[] => {
  const groups = new Map<string, FallbackGroup>();
  for (const { taskTypeKey, wanted, used } of composition?.cefrFallbacks ?? []) {
    const key = `${taskTypeKey}|${wanted}|${used}`;
    groups.set(key, { taskTypeKey, wanted, used, count: (groups.get(key)?.count ?? 0) + 1 });
  }
  return [...groups.values()];
};

const matchesSearch = (item: ExamPreviewItem, search: string): boolean => {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  // "12" or "#12" means question 12, not every text that contains 12.
  const number = /^#?(\d+)$/.exec(term);
  if (number) return item.orderIndex + 1 === Number(number[1]);
  return [item.title, item.promptText, item.taskTypeDisplayName, ...item.options.map((o) => o.text)].some(
    (text) => text?.toLowerCase().includes(term),
  );
};

export const filterQuestions = (
  items: ExamPreviewItem[],
  filters: QuestionFilters,
  isReported: (questionPublicId: string) => boolean,
): ExamPreviewItem[] =>
  items.filter(
    (item) =>
      (!filters.skill || item.section === filters.skill) &&
      (!filters.taskType || item.taskType === filters.taskType) &&
      (!filters.cefr || levelOf(item) === filters.cefr) &&
      (filters.status !== "ISSUES" || issuesOf(item).length > 0) &&
      (filters.status !== "REPORTED" ||
        Boolean(item.sourceQuestionPublicId && isReported(item.sourceQuestionPublicId))) &&
      matchesSearch(item, filters.search),
  );

/** The text around each gap: n gaps give n + 1 parts. */
export const splitAtGaps = (passage: string): string[] => passage.split(new RegExp(GAP_PATTERN, "g"));

/** One line that tells questions apart while they are collapsed. */
export const questionSummary = (item: ExamPreviewItem): string =>
  (item.promptText || item.options[0]?.text || item.title || "")
    .replace(new RegExp(GAP_PATTERN, "g"), "____")
    .replace(/\s+/g, " ")
    .trim();

import type { Locale } from "@pte/ui";
import { RUBRIC_SKILLS, RUBRIC_SKILL_FILTER_ALL } from "./constants";
import type {
  AzureMappingResponse,
  RubricSkill,
  RubricSkillFilter,
  RubricTaskTypeGroup,
  RubricTraitDetailsResponse,
  TaskTypeRubricResponse,
} from "./types";

/**
 * Display helpers for the rubric pages. They only arrange and label what the API returns; no scoring rule,
 * scale or weight is decided here.
 */

export type MessageValues = Record<string, string | number>;

export function formatMessage(template: string, values: MessageValues = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

/** A task type appears under every skill it counts toward (e.g. Repeat Sentence: Speaking and Listening). */
export function groupTaskTypesBySkill(
  taskTypes: readonly TaskTypeRubricResponse[],
  filter: RubricSkillFilter,
): RubricTaskTypeGroup[] {
  const skills: readonly RubricSkill[] =
    filter === RUBRIC_SKILL_FILTER_ALL ? RUBRIC_SKILLS : [filter];
  return skills
    .map((skill) => ({
      skill,
      taskTypes: taskTypes.filter((taskType) => taskType.skills.includes(skill)),
    }))
    .filter((group) => group.taskTypes.length > 0);
}

export function countDistinctTaskTypes(taskTypes: readonly TaskTypeRubricResponse[]): number {
  return new Set(taskTypes.map((taskType) => taskType.taskType)).size;
}

export function hasEnabledGate(rubric: TaskTypeRubricResponse): boolean {
  return rubric.gates.some((gate) => gate.enabled);
}

const AZURE_SOURCE = "AZURE";

/** A trait has something to show below its card: level descriptions, or the Azure band table it is scored by. */
export function hasLevelDetail(trait: RubricTraitDetailsResponse): boolean {
  return trait.levels.length > 0 || trait.source === AZURE_SOURCE;
}

/** Answer-key task types have no traits; they are scored against the key. */
const ANSWER_KEY_SOURCE = "OBJECTIVE";

/** How a task type is scored: each scorer its traits use, once and in trait order, or the answer key. */
export function scoringMethods(rubric: TaskTypeRubricResponse): string[] {
  if (rubric.traits.length === 0) return [ANSWER_KEY_SOURCE];
  return [...new Set(rubric.traits.map((trait) => trait.source))];
}

export function formatAchievedOfMax(achieved: number, max: number | string): string {
  return `${achieved}/${max}`;
}

/**
 * The sum of the declared trait maxima; a per-word trait (maximum = passage length N) is named by its symbol
 * rather than given a number. Null for answer-key task types, which have no traits.
 */
export function formatRubricMaxTotal(
  traits: readonly RubricTraitDetailsResponse[],
  perWordSymbol: string,
): string | null {
  if (traits.length === 0) return null;
  const fixedTotal = traits.reduce((total, trait) => total + (trait.maxScore ?? 0), 0);
  const hasPerWord = traits.some((trait) => trait.perWord);
  if (!hasPerWord) return String(fixedTotal);
  return fixedTotal > 0 ? `${perWordSymbol} + ${fixedTotal}` : perWordSymbol;
}

export function traitDisplayName(trait: RubricTraitDetailsResponse, locale: Locale): string {
  return locale === "vi" ? trait.displayNameVi : trait.displayNameEn;
}

/**
 * The notice while the Azure table is uncalibrated, in the page's language. The API's label is one fixed Vietnamese
 * sentence, so it would show Vietnamese on an English page; only the flag is read from it.
 */
export function uncalibratedLabel(
  mapping: Pick<AzureMappingResponse, "calibrated"> | null,
  localized: string,
): string | null {
  return !mapping || mapping.calibrated ? null : localized;
}

import type { ScoreSimulationRequest, ScoreTemplateItemResponse, ScoreTemplateResponse } from "@pte/api-client";
import { SKILL_EXAMPLE_AVERAGE, TASK_TYPE_AVERAGE_MAX } from "./constants";

export const SIMULATED_SKILLS = ["SPEAKING", "WRITING", "READING", "LISTENING"] as const;
export type SimulatedSkill = (typeof SIMULATED_SKILLS)[number];

/** A task type of the template and the skills its weights count it toward (read from the template, not derived). */
export interface TemplateTaskType {
  taskType: string;
  skills: SimulatedSkill[];
}

const WEIGHT_OF: Record<SimulatedSkill, (item: ScoreTemplateItemResponse) => number> = {
  SPEAKING: (item) => item.speakingWeight,
  WRITING: (item) => item.writingWeight,
  READING: (item) => item.readingWeight,
  LISTENING: (item) => item.listeningWeight,
};

const taskTypeOf = (item: ScoreTemplateItemResponse): string => item.taskTypeKey || item.taskType || "";

/** The template's task types once each, in template order, with the skills they carry weight for. */
export function templateTaskTypes(template: ScoreTemplateResponse | undefined): TemplateTaskType[] {
  const seen = new Set<string>();
  const result: TemplateTaskType[] = [];
  for (const item of template?.items ?? []) {
    const taskType = taskTypeOf(item);
    if (taskType === "" || seen.has(taskType)) continue;
    seen.add(taskType);
    result.push({ taskType, skills: SIMULATED_SKILLS.filter((skill) => WEIGHT_OF[skill](item) > 0) });
  }
  return result;
}

/** What the admin typed for each task type; an empty entry means "no score yet". */
export type AverageInputs = Record<string, string>;

/** Null for an empty entry, the number for a valid one, undefined for anything that is not 0-100. */
export function parseAverage(text: string | undefined): number | null | undefined {
  const trimmed = (text ?? "").trim().replace(",", ".");
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 && value <= TASK_TYPE_AVERAGE_MAX ? value : undefined;
}

/** The request for the typed averages, or null while one is invalid or none is given. No formula means the active one. */
export function skillSimulationRequest(
  templatePublicId: string, inputs: AverageInputs, formulaVersionPublicId?: string,
): ScoreSimulationRequest | null {
  const taskTypeAverages: Record<string, number> = {};
  for (const [taskType, text] of Object.entries(inputs)) {
    const value = parseAverage(text);
    if (value === undefined) return null;
    if (value !== null) taskTypeAverages[taskType] = value;
  }
  if (Object.keys(taskTypeAverages).length === 0) return null;
  return { templatePublicId, taskTypeAverages, ...(formulaVersionPublicId ? { formulaVersionPublicId } : {}) };
}

/** Every task type of the template at the example average. */
export function exampleInputs(taskTypes: readonly TemplateTaskType[]): AverageInputs {
  return Object.fromEntries(taskTypes.map(({ taskType }) => [taskType, String(SKILL_EXAMPLE_AVERAGE)]));
}

/** The template to start with: the ACTIVE one, else the first. */
export function defaultTemplate(templates: readonly ScoreTemplateResponse[]): ScoreTemplateResponse | undefined {
  return templates.find((template) => template.status === "ACTIVE") ?? templates[0];
}

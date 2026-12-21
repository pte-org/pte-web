import type { RubricParametersDocument, TaskTypeRubricResponse } from "@pte/api-client";

/** The exam parts in exam order; a task type sits under the part it is tested in. */
export const RUBRIC_PICKER_SKILLS = ["SPEAKING", "WRITING", "READING", "LISTENING"] as const;

/**
 * The part the picker files a task type under: its exam part from the question-type catalogue, else its first scored
 * skill (a task the catalogue lacks); "" when it is unknown. The skills alone cannot decide it: the API lists them
 * alphabetically, so Repeat Sentence (Listening and Speaking) would land under Listening.
 */
export function skillOf(
  rubrics: readonly TaskTypeRubricResponse[],
  taskType: string,
  sectionOf: (taskType: string) => string | undefined = () => undefined,
): string {
  const rubric = rubrics.find((entry) => entry.taskType === taskType);
  if (!rubric) return "";
  return sectionOf(taskType) ?? rubric.skills[0] ?? "";
}

/** The task types whose parameters differ from the active version's. */
export function editedTaskTypes(
  draft: RubricParametersDocument,
  active: RubricParametersDocument | null,
): Set<string> {
  if (!active) return new Set();
  return new Set(Object.keys(draft.taskTypes).filter((taskType) =>
    JSON.stringify(draft.taskTypes[taskType]) !== JSON.stringify(active.taskTypes[taskType])));
}

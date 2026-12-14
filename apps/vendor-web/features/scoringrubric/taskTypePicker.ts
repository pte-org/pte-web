import type { RubricParametersDocument, TaskTypeRubricResponse } from "@pte/api-client";

/** The skills in exam order; a task type sits under its first (primary) skill. */
export const RUBRIC_PICKER_SKILLS = ["SPEAKING", "WRITING", "READING", "LISTENING"] as const;

/** A task type's primary skill, the one the picker files it under; "" when it is unknown. */
export function skillOf(rubrics: readonly TaskTypeRubricResponse[], taskType: string): string {
  return rubrics.find((rubric) => rubric.taskType === taskType)?.skills[0] ?? "";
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

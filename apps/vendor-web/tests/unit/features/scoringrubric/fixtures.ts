import type {
  RubricTraitDetailsResponse,
  TaskTypeRubricResponse,
} from "@pte/api-client";

export const trait = (
  key: string,
  maxScore: number | null,
  perWord = false,
  overrides: Partial<RubricTraitDetailsResponse> = {},
): RubricTraitDetailsResponse => ({
  key,
  displayNameVi: `${key} vi`,
  displayNameEn: `${key} en`,
  maxScore,
  perWord,
  source: "AI_LLM",
  weight: maxScore ?? 1,
  levels: [],
  ...overrides,
});

export const rubric = (
  taskType: string,
  skills: string[],
  overrides: Partial<TaskTypeRubricResponse> = {},
): TaskTypeRubricResponse => ({
  taskType,
  skills,
  versionPublicId: "version-1",
  versionNo: 1,
  catalogVersion: 1,
  traits: [],
  gates: [],
  formBands: null,
  objectiveRule: null,
  azureMapping: null,
  ...overrides,
});

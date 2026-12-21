import type { RubricParametersDocument, RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import type { VersionActions } from "./versionTypes";
import { levelsLookValid, storedLevels, topLevelOf } from "./levelEditing";
import { FORM_TRAIT_KEY } from "./versionConstants";
import { normalizeBlocks, withItemFormula } from "./itemFormula";
import { policyOf, penaltyValid, singleScoresValid, storedPolicy } from "./objectiveRule";

export function versionActions(status: string, roles: readonly string[], own: boolean): VersionActions {
  const author = roles.some((role) => ["PLATFORM_ADMIN", "ACADEMIC_MANAGER", "ACADEMIC_STAFF", "PLATFORM_AUTHOR"].includes(role));
  const admin = roles.includes("PLATFORM_ADMIN");
  // Below the platform admin nobody signs off their own version; the API applies the same rule.
  const reviewer = admin || (roles.includes("ACADEMIC_MANAGER") && !own);
  return {
    edit: author && ["DRAFT", "REJECTED"].includes(status),
    // A rejected version goes back to review in one step: the editor saves it (which reopens it as a draft) and submits.
    submit: author && ["DRAFT", "REJECTED"].includes(status),
    activate: reviewer && status === "PENDING",
    reject: reviewer && status === "PENDING",
    discard: author && status === "DRAFT",
  };
}

export function canConfirmActivation(checked: boolean, digest: string | null, pending: boolean): boolean {
  return checked && Boolean(digest) && !pending;
}

/** Serialize API declarations without inventing gates, scales or Form rules in the client. */
export function parametersFromRubrics(rubrics: TaskTypeRubricResponse[]): RubricParametersDocument {
  const mapping = rubrics.find((task) => task.azureMapping !== null)?.azureMapping;
  return {
    azureBandMappingVersion: Number(mapping?.version),
    taskTypes: Object.fromEntries(rubrics.map((task) => [task.taskType, taskParameters(task)])),
  };
}

/** Level texts and thresholds are sent only for traits that differ from the Score Guide. */
function taskParameters(task: TaskTypeRubricResponse): RubricTaskParameters {
  const value: RubricTaskParameters = {
    traitScales: Object.fromEntries(task.traits.map((trait) => [trait.key, trait.perWord ? "PER_WORD" : trait.maxScore ?? 0])),
    formBands: task.formBands?.map((band) => ({ ...band })) ?? null,
    gateEnabled: Object.fromEntries(task.gates.map((gate) => [gate.traitKey, gate.enabled])),
  };
  const stored = task.traits.map((trait) => ({ key: trait.key, ...storedLevels(trait) }));
  const texts = stored.flatMap(({ key, texts: own }) => (own ? [[key, own] as const] : []));
  const thresholds = stored.flatMap(({ key, thresholds: own }) => (own ? [[key, own] as const] : []));
  if (texts.length) value.levelTexts = Object.fromEntries(texts);
  if (thresholds.length) value.levelThresholds = Object.fromEntries(thresholds);
  const policy = storedPolicy(task.objectiveRule);
  if (policy) value.objectiveRule = policy;
  return withItemFormula(value, task.itemFormula ? normalizeBlocks(task.itemFormula) : null, task.itemRounding);
}

/** Early editor feedback only; backend validation owns every write and scoring decision. */
export function parametersLookValid(parameters: RubricParametersDocument, rubrics: TaskTypeRubricResponse[]): boolean {
  return rubrics.every((task) => {
    const value = parameters.taskTypes[task.taskType];
    if (!value) return false;
    if (!task.traits.every((trait) => levelsLookValid(trait, value))) return false;
    if (task.objectiveRule) {
      const policy = policyOf(value);
      if (!penaltyValid(policy.wrongPenalty, task.objectiveRule.maxWrongPenalty ?? 0) || !singleScoresValid(policy)) return false;
    }
    const bands = value.formBands;
    if (!bands) return task.formBands === null;
    const form = task.traits.find((trait) => trait.key === FORM_TRAIT_KEY);
    // The draft's Form scale, which the admin may have changed, not the one the version was read with.
    const max = form ? topLevelOf(form, value) : undefined;
    if (!bands.some((band) => band.band === max)) return false;
    const sorted = [...bands].sort((a, b) => a.minWords - b.minWords);
    return sorted.every((band, index) => Number.isInteger(band.minWords) && Number.isInteger(band.maxWords) && Number.isInteger(band.band)
      && band.minWords >= 0 && band.maxWords >= band.minWords && band.band >= 0 && band.band <= (max ?? 0)
      && (index === 0 || band.minWords > sorted[index - 1].maxWords));
  });
}

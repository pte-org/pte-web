import {
  CEFR_MIX_LEVELS,
  draftToTargets,
  isValidMix,
  mixToDraft,
  type CefrMixDraft,
  type ScoreTemplateResponse,
} from "@pte/api-client";

const blankMix = (): CefrMixDraft =>
  Object.fromEntries(CEFR_MIX_LEVELS.map((level) => [level, ""])) as CefrMixDraft;

/** The form's starting values: the template's mix, or every field empty when it has none. */
export const cefrMixOf = (template: Pick<ScoreTemplateResponse, "cefrTargets">): CefrMixDraft =>
  template.cefrTargets && template.cefrTargets.length > 0 ? mixToDraft(template.cefrTargets) : blankMix();

export const isCefrMixChanged = (
  draft: CefrMixDraft,
  template: Pick<ScoreTemplateResponse, "cefrTargets">,
): boolean => JSON.stringify(draft) !== JSON.stringify(cefrMixOf(template));

/** An edited mix that cannot be saved: a field is not a whole number from 0 to 100, or the total is not 100. */
export const isCefrMixInvalid = (
  draft: CefrMixDraft,
  template: Pick<ScoreTemplateResponse, "cefrTargets">,
): boolean => isCefrMixChanged(draft, template) && !isValidMix(draft);

/** The mix to send with a save: only when it was edited, so an untouched template keeps its own. */
export const cefrMixPayload = (
  draft: CefrMixDraft,
  template: Pick<ScoreTemplateResponse, "cefrTargets">,
): { cefrTargets?: ReturnType<typeof draftToTargets> } =>
  isCefrMixChanged(draft, template) ? { cefrTargets: draftToTargets(draft) } : {};

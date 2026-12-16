import type {
  FormulaBlock, ItemFormulaCheckRequest, RubricParametersDocument, RubricTaskParameters, ScoreRounding,
  TaskTypeRubricResponse,
} from "@pte/api-client";

/** The passage length the try-out starts with for a trait scored per word. */
export const SAMPLE_WORDS = 40;

export type VariableKind = "score" | "max";

export const scoreName = (trait: string): string => `score:${trait}`;
export const maxName = (trait: string): string => `max:${trait}`;

const VARIABLE_NAME = /(score|max):([A-Z0-9_]+)/g;

/** A formula or one variable name with every `score:X` and `max:X` written the way `words` says. */
export const variablesInWords = (text: string, words: (kind: VariableKind, trait: string) => string): string =>
  text.replace(VARIABLE_NAME, (_match, kind: VariableKind, trait: string) => words(kind, trait));

const block = (type: FormulaBlock["type"], value: string | null, children: FormulaBlock[] | null = null): FormulaBlock =>
  ({ type, value, children });

const addedUp = (names: readonly string[]): FormulaBlock =>
  block("GROUP", null, names.flatMap((name, index) => [
    ...(index === 0 ? [] : [block("OPERATOR", "+")]),
    block("VARIABLE", name),
  ]));

/** The default formula written out in blocks: all points earned over all points possible, times 100. */
export const defaultItemFormula = (traits: readonly string[]): FormulaBlock[] => [
  addedUp(traits.map(scoreName)),
  block("OPERATOR", "/"),
  addedUp(traits.map(maxName)),
  block("OPERATOR", "*"),
  block("NUMBER", "100"),
];

/** Blocks with every key present, so an unchanged formula compares equal to the stored one. */
export const normalizeBlocks = (blocks: readonly FormulaBlock[]): FormulaBlock[] =>
  blocks.map((entry) => block(entry.type, entry.value ?? null, entry.children ? normalizeBlocks(entry.children) : null));

/** The task's parameters with its formula and rounding set; the defaults are left out, as the server stores them. */
export function withItemFormula(
  value: RubricTaskParameters,
  formula: FormulaBlock[] | null | undefined,
  rounding: ScoreRounding | undefined,
): RubricTaskParameters {
  const next = { ...value };
  delete next.itemFormula;
  delete next.itemRounding;
  if (formula) next.itemFormula = formula;
  if (rounding && rounding !== "HALF_UP") next.itemRounding = rounding;
  return next;
}

/** The most a trait can earn under these parameters; null when that is the passage's word count. */
export function traitMaximum(value: RubricTaskParameters, trait: string): number | null {
  if (trait === "FORM" && value.formBands) return Math.max(0, ...value.formBands.map((band) => band.band));
  const scale = value.traitScales[trait];
  return scale === "PER_WORD" ? null : (scale ?? 0);
}

/** What has been typed into the try-out of one task type; anything not typed yet starts at its maximum. */
export interface TryInput {
  scores: Readonly<Record<string, number>>;
  words: number;
}

export const EMPTY_TRY: TryInput = { scores: {}, words: SAMPLE_WORDS };

/** The points sent to be scored, kept within what the parameters allow now. */
export function sampleOf(value: RubricTaskParameters, traits: readonly string[], input: TryInput): {
  traitScores: Record<string, number>;
  wordCount: number | null;
} {
  const traitScores = Object.fromEntries(traits.map((trait) => {
    const maximum = traitMaximum(value, trait) ?? input.words;
    return [trait, Math.min(input.scores[trait] ?? maximum, maximum)];
  }));
  const perWord = traits.some((trait) => traitMaximum(value, trait) === null);
  return { traitScores, wordCount: perWord ? input.words : null };
}

interface CheckScope {
  /** An editable version checks every formula of its own, since Save depends on all of them. */
  gating: boolean;
  /** The task type on screen, which also gets its try-out scored. */
  shown: string | null;
  inputs: Readonly<Record<string, TryInput>>;
}

/** The formula checks to ask the server for. */
export function itemFormulaRequests(
  parameters: RubricParametersDocument,
  rubrics: readonly TaskTypeRubricResponse[],
  { gating, shown, inputs }: CheckScope,
): ItemFormulaCheckRequest[] {
  return rubrics.flatMap(({ taskType, traits }) => {
    const value = parameters.taskTypes[taskType];
    const onScreen = taskType === shown;
    if (!value || traits.length === 0 || (!onScreen && !(gating && value.itemFormula))) return [];
    const keys = traits.map((trait) => trait.key);
    return [{
      taskType,
      blocks: value.itemFormula ?? null,
      taskParameters: value,
      ...(onScreen ? { sample: sampleOf(value, keys, inputs[taskType] ?? EMPTY_TRY) } : {}),
    }];
  });
}

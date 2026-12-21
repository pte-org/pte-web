import type { RubricLevelResponse, RubricTaskParameters, RubricTraitDetailsResponse } from "@pte/api-client";
import { FORM_TRAIT_KEY, RUBRIC_EDIT_CONFIG } from "./versionConstants";

type Trait = RubricTraitDetailsResponse;

const NO_THRESHOLDS = "NONE";

const textsOf = (levels: readonly RubricLevelResponse[]): string[] =>
  [...levels].sort((left, right) => left.level - right.level).map((level) => level.text);

const sameList = <T,>(left: readonly T[], right: readonly T[]): boolean =>
  left.length === right.length && left.every((entry, index) => entry === right[index]);

/** The Score Guide's texts of levels 0..N, as the read API declares them. */
export const pearsonTextsOf = (trait: Trait): string[] => textsOf(trait.pearsonLevels ?? trait.levels);

/** The Score Guide's thresholds of levels 1..N; empty when no formula bands the trait. */
export const pearsonThresholdsOf = (trait: Trait): number[] => [...(trait.pearsonThresholds ?? [])];

export const hasThresholds = (trait: Trait): boolean =>
  Boolean(trait.thresholdKind) && trait.thresholdKind !== NO_THRESHOLDS;

/** The draft's texts of levels 0..N: its own when it has them, else Pearson's. */
export const levelTextsOf = (trait: Trait, value: RubricTaskParameters): string[] =>
  [...(value.levelTexts?.[trait.key] ?? pearsonTextsOf(trait))];

/** The draft's thresholds of levels 1..N: its own when it has them, else the defaults. */
export const levelThresholdsOf = (trait: Trait, value: RubricTaskParameters): number[] =>
  [...(value.levelThresholds?.[trait.key] ?? pearsonThresholdsOf(trait))];

/** The draft's top level (its scale 0..N); the read maximum for a trait the API sent without levels. */
export const topLevelOf = (trait: Trait, value: RubricTaskParameters): number => {
  const texts = levelTextsOf(trait, value);
  return texts.length > 0 ? texts.length - 1 : trait.maxScore ?? 0;
};

const withEntry = <T,>(map: Record<string, T> | undefined, key: string, entry: T | null): Record<string, T> | undefined => {
  const next = { ...(map ?? {}) };
  if (entry === null) delete next[key];
  else next[key] = entry;
  return Object.keys(next).length ? next : undefined;
};

/**
 * Writes a trait's texts and thresholds back, keeping only what differs from Pearson: a trait left as the Score Guide
 * has it sends nothing, so an untouched version sends exactly the parameters it was read with.
 */
function store(trait: Trait, value: RubricTaskParameters, texts: string[], thresholds: number[]): RubricTaskParameters {
  const pearson = pearsonTextsOf(trait);
  const rescaled = texts.length !== pearson.length;
  const next: RubricTaskParameters = { ...value };
  const levelTexts = withEntry(value.levelTexts, trait.key, rescaled || !sameList(texts, pearson) ? texts : null);
  const levelThresholds = withEntry(value.levelThresholds, trait.key,
    hasThresholds(trait) && (rescaled || !sameList(thresholds, pearsonThresholdsOf(trait))) ? thresholds : null);
  if (levelTexts) next.levelTexts = levelTexts;
  else delete next.levelTexts;
  if (levelThresholds) next.levelThresholds = levelThresholds;
  else delete next.levelThresholds;
  if (trait.scaleEditable) next.traitScales = { ...value.traitScales, [trait.key]: texts.length - 1 };
  const oldTop = topLevelOf(trait, value);
  const newTop = texts.length - 1;
  if (trait.key === FORM_TRAIT_KEY && value.formBands && oldTop !== newTop) {
    next.formBands = rescaleFormBands(value.formBands, oldTop, newTop);
  }
  return next;
}

/**
 * The Form bands after the Form scale changes: a band at the old top follows it to the new top, so one band still
 * earns the maximum (the server's rule), and a band above the new top is lowered to it.
 */
function rescaleFormBands(bands: NonNullable<RubricTaskParameters["formBands"]>, oldTop: number, newTop: number): NonNullable<RubricTaskParameters["formBands"]> {
  return bands.map((band) => ({ ...band, band: band.band === oldTop ? newTop : Math.min(band.band, newTop) }));
}

/**
 * Sets the top level. Raising shows the Pearson text of a level the Score Guide has and an empty one to fill beyond
 * it; lowering drops the levels above. A trait whose number of levels is fixed is left as it is.
 */
export function withTopLevel(trait: Trait, value: RubricTaskParameters, top: number): RubricTaskParameters {
  if (!trait.scaleEditable) return value;
  const texts = levelTextsOf(trait, value);
  const pearson = pearsonTextsOf(trait);
  const thresholds = levelThresholdsOf(trait, value);
  const defaults = pearsonThresholdsOf(trait);
  const nextTexts = Array.from({ length: top + 1 }, (_, level) => texts[level] ?? pearson[level] ?? "");
  const nextThresholds = hasThresholds(trait)
    ? Array.from({ length: top }, (_, index) => thresholds[index] ?? defaults[index] ?? RUBRIC_EDIT_CONFIG.maxThreshold)
    : [];
  return store(trait, value, nextTexts, nextThresholds);
}

/**
 * New Form bands. Form's top level is the highest Form score a band gives (the server's rule), so it follows the
 * bands: a higher score adds levels to describe, a lower one drops the levels above it.
 */
export function withFormBands(trait: Trait, value: RubricTaskParameters, bands: NonNullable<RubricTaskParameters["formBands"]>): RubricTaskParameters {
  const { minTopLevel, maxTopLevel } = RUBRIC_EDIT_CONFIG;
  const highest = Math.max(0, ...bands.map((band) => band.band));
  const top = Math.min(maxTopLevel, Math.max(minTopLevel, highest));
  return { ...withTopLevel(trait, value, top), formBands: bands };
}

export function withLevelText(trait: Trait, value: RubricTaskParameters, level: number, text: string): RubricTaskParameters {
  const texts = levelTextsOf(trait, value);
  texts[level] = text;
  return store(trait, value, texts, levelThresholdsOf(trait, value));
}

/** {@code level} is 1..N: level 0 never has a threshold. */
export function withThreshold(trait: Trait, value: RubricTaskParameters, level: number, threshold: number): RubricTaskParameters {
  const thresholds = levelThresholdsOf(trait, value);
  thresholds[level - 1] = threshold;
  return store(trait, value, levelTextsOf(trait, value), thresholds);
}

/** The whole trait back to the Score Guide: its levels, texts and thresholds. */
export function restoreTrait(trait: Trait, value: RubricTaskParameters): RubricTaskParameters {
  return store(trait, value, pearsonTextsOf(trait), pearsonThresholdsOf(trait));
}

/** Whether a level's text differs from the Score Guide's; a level the Score Guide does not have is new. */
export function levelState(trait: Trait, value: RubricTaskParameters, level: number): "pearson" | "edited" | "new" {
  const pearson = pearsonTextsOf(trait)[level];
  if (pearson === undefined) return "new";
  return levelTextsOf(trait, value)[level] === pearson ? "pearson" : "edited";
}

export const traitMatchesPearson = (trait: Trait, value: RubricTaskParameters): boolean =>
  !value.levelTexts?.[trait.key] && !value.levelThresholds?.[trait.key];

export const levelTextValid = (text: string): boolean =>
  text.trim() !== "" && text.length <= RUBRIC_EDIT_CONFIG.maxLevelText;

/** Whole numbers 0-100, each above the one before (the server's rule for both kinds). */
export const thresholdsValid = (thresholds: readonly number[]): boolean =>
  thresholds.every((threshold, index) => Number.isInteger(threshold) && threshold >= 0
    && threshold <= RUBRIC_EDIT_CONFIG.maxThreshold && (index === 0 || threshold > thresholds[index - 1]));

/** Early editor feedback for a trait's levels; the server's validation owns the write. */
export function levelsLookValid(trait: Trait, value: RubricTaskParameters): boolean {
  const texts = levelTextsOf(trait, value);
  const top = texts.length - 1;
  const countOk = !trait.scaleEditable || (top >= RUBRIC_EDIT_CONFIG.minTopLevel && top <= RUBRIC_EDIT_CONFIG.maxTopLevel);
  const thresholds = levelThresholdsOf(trait, value);
  const thresholdsOk = !hasThresholds(trait) || (thresholds.length === top && thresholdsValid(thresholds));
  return countOk && thresholdsOk && texts.every(levelTextValid);
}

/** What a read trait sends back: its texts and thresholds only where they differ from the Score Guide. */
export function storedLevels(trait: Trait): { texts: string[] | null; thresholds: number[] | null } {
  const texts = textsOf(trait.levels);
  const pearson = pearsonTextsOf(trait);
  const thresholds = trait.thresholds ?? [];
  const rescaled = texts.length !== pearson.length;
  return {
    texts: rescaled || !sameList(texts, pearson) ? texts : null,
    thresholds: hasThresholds(trait) && (rescaled || !sameList(thresholds, pearsonThresholdsOf(trait))) ? [...thresholds] : null,
  };
}

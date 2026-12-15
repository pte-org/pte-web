import type { RubricDiffResponse } from "@pte/api-client";
import { describeChange, type DescribedChange } from "./versionImpact";
import type { RubricEditText } from "./versionTypes";

type Change = RubricDiffResponse["changes"][number];

/** One level description the version adds, removes or rewrites; null on the side where the level does not exist. */
export interface LevelTextChange {
  level: number;
  before: string | null;
  after: string | null;
}

/** The changes of one trait (or one task type's Form bands or item formula), so the approver reads them together. */
export interface DiffGroup {
  key: string;
  taskType: string | null;
  title: string;
  /** Short settings (weight, scale, gate, band), each read as "label: before → after". */
  facts: DescribedChange[];
  /** Level descriptions: long prose, shown full width instead of squeezed into a table cell. */
  texts: LevelTextChange[];
  /** How many edits the group holds: a scale change that only follows from adding or removing levels is not one more. */
  count: number;
}

const TRAIT_PATH = /^taskTypes\.([A-Z0-9_]+)\.(?:traitWeights|traitScales|gateEnabled|levelTexts)\.([A-Z0-9_]+)/;
const LEVEL_TEXT_PATH = /^taskTypes\.([A-Z0-9_]+)\.levelTexts\.([A-Z0-9_]+)\[(\d+)]$/;
const FORM_BAND_PATH = /^taskTypes\.([A-Z0-9_]+)\.formBands\[/;
const ITEM_FORMULA_PATH = /^taskTypes\.([A-Z0-9_]+)\.(?:itemFormula|itemRounding)$/;
const NAME_SEPARATOR = " · ";

/** A trait's level texts in level order, 0..N. */
export const levelTexts = (levels: readonly { level: number; text: string }[]): string[] =>
  [...levels].sort((left, right) => left.level - right.level).map((entry) => entry.text);

const unquote = (value: string | null): string | null => (value === null ? null : value.replace(/^"|"$/g, ""));

function groupOf(change: Change, traitNames: ReadonlyMap<string, string>, text: RubricEditText): Omit<DiffGroup, "facts" | "texts" | "count"> {
  const trait = TRAIT_PATH.exec(change.path);
  if (trait) {
    const [, taskType, key] = trait;
    return { key: `${taskType}.${key}`, taskType, title: traitNames.get(`${taskType}.${key}`) ?? key };
  }
  const band = FORM_BAND_PATH.exec(change.path);
  if (band) return { key: `${band[1]}.FORM_BANDS`, taskType: band[1], title: text.changeForm };
  const formula = ITEM_FORMULA_PATH.exec(change.path);
  if (formula) return { key: `${formula[1]}.ITEM_FORMULA`, taskType: formula[1], title: text.tabFormula };
  return { key: "OTHER", taskType: null, title: text.change };
}

/**
 * The level text a side really shows. A version that never edited a trait's texts stores none and reads Pearson's,
 * so the diff reports such a side as null; the active rubric's own levels fill it in, and a level whose text did
 * not really change is dropped instead of shown as added.
 */
function levelChange(match: RegExpExecArray, change: Change, activeLevels: ReadonlyMap<string, readonly string[]>): LevelTextChange | null {
  const [, taskType, trait, index] = match;
  const level = Number(index);
  const active = activeLevels.get(`${taskType}.${trait}`)?.[level] ?? null;
  const before = unquote(change.beforeValue) ?? active;
  const after = unquote(change.afterValue);
  return before === after ? null : { level, before, after };
}

/** The diff grouped by trait, in order of first appearance; level descriptions sorted by level. */
export function groupChanges(
  changes: readonly Change[],
  traitNames: ReadonlyMap<string, string>,
  text: RubricEditText,
  /** The active rubric's level texts by "TASK_TYPE.TRAIT", levels 0..N. */
  activeLevels: ReadonlyMap<string, readonly string[]> = new Map(),
): DiffGroup[] {
  const groups = new Map<string, DiffGroup>();
  for (const change of changes) {
    const levelMatch = LEVEL_TEXT_PATH.exec(change.path);
    const level = levelMatch ? levelChange(levelMatch, change, activeLevels) : null;
    if (levelMatch && !level) continue;
    const head = groupOf(change, traitNames, text);
    const group = groups.get(head.key) ?? { ...head, facts: [], texts: [], count: 0 };
    groups.set(head.key, group);
    if (level) {
      group.texts.push(level);
      continue;
    }
    const line = describeChange(change, traitNames, text);
    const prefix = `${head.title}${NAME_SEPARATOR}`;
    group.facts.push({ ...line, what: line.what.startsWith(prefix) ? line.what.slice(prefix.length) : line.what });
  }
  for (const group of groups.values()) {
    group.texts.sort((left, right) => left.level - right.level);
    const levelsMoved = group.texts.some((level) => level.before === null || level.after === null);
    const scaleFollows = levelsMoved ? group.facts.filter((fact) => fact.what === text.changeScale).length : 0;
    group.count = group.facts.length - scaleFollows + group.texts.length;
  }
  return [...groups.values()];
}

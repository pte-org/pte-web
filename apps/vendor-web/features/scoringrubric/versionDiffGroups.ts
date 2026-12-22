import type { RubricDiffResponse } from "@pte/api-client";
import { describeChange, SYSTEM_PATH, type DescribedChange } from "./versionImpact";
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

const TRAIT_PATH = /^taskTypes\.([A-Z0-9_]+)\.(?:traitWeights|traitScales|gateEnabled|levelTexts|levelThresholds)\.([A-Z0-9_]+)/;
const LEVEL_TEXT_PATH = /^taskTypes\.([A-Z0-9_]+)\.levelTexts\.([A-Z0-9_]+)\[(\d+)]$/;
const THRESHOLD_PATH = /^taskTypes\.([A-Z0-9_]+)\.levelThresholds\.([A-Z0-9_]+)\[(\d+)]$/;
const FORM_BAND_PATH = /^taskTypes\.([A-Z0-9_]+)\.formBands\[/;
const SCALE_PATH = /^taskTypes\.([A-Z0-9_]+)\.traitScales\.([A-Z0-9_]+)$/;
const ITEM_FORMULA_PATH = /^taskTypes\.([A-Z0-9_]+)\.(?:itemFormula|itemRounding)$/;
const OBJECTIVE_RULE_PATH = /^taskTypes\.([A-Z0-9_]+)\.objectiveRule\./;
const NAME_SEPARATOR = " · ";

/** A trait's level texts in level order, 0..N. */
export const levelTexts = (levels: readonly { level: number; text: string }[]): string[] =>
  [...levels].sort((left, right) => left.level - right.level).map((entry) => entry.text);

/** A trait's thresholds of levels 1..N in the active rubric (its own or the defaults it reads), and the defaults. */
export interface TraitThresholds {
  kind: string;
  active: readonly number[];
  pearson: readonly number[];
}

interface LevelSources {
  active: ReadonlyMap<string, readonly string[]>;
  pearson: ReadonlyMap<string, readonly string[]>;
}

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
  const objective = OBJECTIVE_RULE_PATH.exec(change.path);
  if (objective) return { key: `${objective[1]}.OBJECTIVE_RULE`, taskType: objective[1], title: text.objectiveRule };
  if (SYSTEM_PATH.test(change.path)) return { key: "SYSTEM", taskType: null, title: text.diffSystem };
  return { key: "OTHER", taskType: null, title: text.change };
}

/**
 * The level text a side really shows. A version whose texts equal Pearson's stores none and reads Pearson's, so the
 * diff reports such a side as null: the before side is filled from the active rubric's levels, the after side from
 * Pearson's when the level is still on the new scale. Only a level past the new top is really removed, and a level
 * whose text did not really change is dropped instead of shown as added or removed.
 */
function levelChange(match: RegExpExecArray, change: Change, levels: LevelSources, newTops: ReadonlyMap<string, number>): LevelTextChange | null {
  const [, taskType, trait, index] = match;
  const key = `${taskType}.${trait}`;
  const level = Number(index);
  const before = unquote(change.beforeValue) ?? levels.active.get(key)?.[level] ?? null;
  const top = newTops.get(key);
  const onNewScale = top === undefined || level <= top;
  const after = unquote(change.afterValue) ?? (onNewScale ? levels.pearson.get(key)?.[level] ?? null : null);
  return before === after ? null : { level, before, after };
}

const thresholdValue = (value: string | null): number | null => (value === null ? null : Number(unquote(value)));

/**
 * All of a trait's threshold edits as one line, both sides in full. A side that stores no thresholds reads the
 * defaults, so a null before is the active rubric's own list; a draft that drops every stored value reads Pearson's.
 */
function thresholdFact(changes: readonly Change[], source: TraitThresholds | undefined, text: RubricEditText): { fact: DescribedChange; follows: boolean } {
  const byIndex = new Map(changes.map((change) => [Number(THRESHOLD_PATH.exec(change.path)?.[3]), change] as const));
  const active = source?.active ?? [];
  const length = Math.max(active.length, ...[...byIndex.keys()].map((index) => index + 1));
  // A threshold the diff does not list is the same on both sides: stored by both, or by neither. The active version
  // stores a list when one of its values shows; the draft stores at least up to the last value it sets.
  const activeStores = changes.some((change) => change.beforeValue !== null);
  const draftLength = Math.max(0, ...[...byIndex].filter(([, change]) => change.afterValue !== null).map(([index]) => index + 1));
  const before: (number | null)[] = [];
  const after: (number | null)[] = [];
  for (let index = 0; index < length; index += 1) {
    const change = byIndex.get(index);
    const kept = active[index] ?? null;
    before.push(change ? thresholdValue(change.beforeValue) ?? kept : kept);
    after.push(change ? thresholdValue(change.afterValue) : activeStores || index < draftLength ? kept : null);
  }
  const storesNone = changes.every((change) => change.afterValue === null) && byIndex.size >= active.length;
  const present = (values: readonly (number | null)[]): number[] => values.filter((value): value is number => value !== null);
  const shown = (values: readonly number[]): string => (values.length > 0 ? values.join(" · ") : "—");
  const beforeList = present(before);
  const afterList = storesNone ? [...(source?.pearson ?? [])] : present(after);
  // Only a level added or removed: the levels on both sides keep their thresholds, so the line is no edit of its own.
  const follows = beforeList.length !== afterList.length
    && beforeList.slice(0, Math.min(beforeList.length, afterList.length)).every((value, index) => value === afterList[index]);
  const words = text as Readonly<Record<string, string | undefined>>;
  const kind = source ? words[`threshold${source.kind}`] : undefined;
  return {
    fact: {
      taskType: THRESHOLD_PATH.exec(changes[0].path)?.[1] ?? null,
      what: kind ? `${text.changeThresholds} (${kind})` : text.changeThresholds,
      before: shown(beforeList),
      after: shown(afterList),
    },
    follows,
  };
}

/** Each trait's new top level, for the traits whose scale the version changes to a number. */
function newTopLevels(changes: readonly Change[]): Map<string, number> {
  const tops = new Map<string, number>();
  for (const change of changes) {
    const match = SCALE_PATH.exec(change.path);
    const top = Number(unquote(change.afterValue));
    if (match && Number.isInteger(top)) tops.set(`${match[1]}.${match[2]}`, top);
  }
  return tops;
}

/**
 * A lower scale drops the levels above its new top. When neither side stores its own texts the server lists no level
 * text, so the dropped levels are added here from the active rubric's texts: the approver sees what goes.
 */
function addRemovedLevels(changes: readonly Change[], groups: ReadonlyMap<string, DiffGroup>,
  activeLevels: ReadonlyMap<string, readonly string[]>): void {
  for (const change of changes) {
    const match = SCALE_PATH.exec(change.path);
    const before = Number(unquote(change.beforeValue));
    const after = Number(unquote(change.afterValue));
    if (!match || !Number.isInteger(before) || !Number.isInteger(after) || after >= before) continue;
    const key = `${match[1]}.${match[2]}`;
    const group = groups.get(key);
    const texts = activeLevels.get(key);
    if (!group || !texts) continue;
    for (let level = after + 1; level <= before; level += 1) {
      const text = texts[level];
      if (text !== undefined && !group.texts.some((entry) => entry.level === level)) group.texts.push({ level, before: text, after: null });
    }
  }
}

/** The diff grouped by trait, in order of first appearance; level descriptions sorted by level. */
export function groupChanges(
  changes: readonly Change[],
  traitNames: ReadonlyMap<string, string>,
  text: RubricEditText,
  /** The active rubric's level texts by "TASK_TYPE.TRAIT", levels 0..N. */
  activeLevels: ReadonlyMap<string, readonly string[]> = new Map(),
  /** Pearson's level texts by "TASK_TYPE.TRAIT", levels 0..N: what a version that stores no texts reads. */
  pearsonLevels: ReadonlyMap<string, readonly string[]> = new Map(),
  /** The active rubric's thresholds by "TASK_TYPE.TRAIT", for the traits a formula bands into levels. */
  thresholds: ReadonlyMap<string, TraitThresholds> = new Map(),
): DiffGroup[] {
  const groups = new Map<string, DiffGroup>();
  const thresholdChanges = new Map<string, Change[]>();
  /** Per group, the threshold lines that only follow from adding or removing levels. */
  const followingThresholds = new Map<string, number>();
  for (const change of changes) {
    const match = THRESHOLD_PATH.exec(change.path);
    if (match) thresholdChanges.set(`${match[1]}.${match[2]}`, [...(thresholdChanges.get(`${match[1]}.${match[2]}`) ?? []), change]);
  }
  const levels: LevelSources = { active: activeLevels, pearson: pearsonLevels };
  const newTops = newTopLevels(changes);
  for (const change of changes) {
    const threshold = THRESHOLD_PATH.exec(change.path);
    const thresholdKey = threshold ? `${threshold[1]}.${threshold[2]}` : null;
    // A trait's thresholds read as one line, written where the first of them appears.
    if (thresholdKey && !thresholdChanges.has(thresholdKey)) continue;
    const levelMatch = LEVEL_TEXT_PATH.exec(change.path);
    const level = levelMatch ? levelChange(levelMatch, change, levels, newTops) : null;
    if (levelMatch && !level) continue;
    const head = groupOf(change, traitNames, text);
    const group = groups.get(head.key) ?? { ...head, facts: [], texts: [], count: 0 };
    groups.set(head.key, group);
    if (level) {
      group.texts.push(level);
      continue;
    }
    if (thresholdKey) {
      const { fact, follows } = thresholdFact(thresholdChanges.get(thresholdKey) ?? [], thresholds.get(thresholdKey), text);
      group.facts.push(fact);
      if (follows) followingThresholds.set(head.key, (followingThresholds.get(head.key) ?? 0) + 1);
      thresholdChanges.delete(thresholdKey);
      continue;
    }
    const line = describeChange(change, traitNames, text);
    const prefix = `${head.title}${NAME_SEPARATOR}`;
    group.facts.push({ ...line, what: line.what.startsWith(prefix) ? line.what.slice(prefix.length) : line.what });
  }
  addRemovedLevels(changes, groups, activeLevels);
  for (const group of groups.values()) {
    group.texts.sort((left, right) => left.level - right.level);
    const levelsMoved = group.texts.some((level) => level.before === null || level.after === null);
    const scaleFollows = levelsMoved ? group.facts.filter((fact) => fact.what === text.changeScale).length : 0;
    group.count = group.facts.length - scaleFollows - (followingThresholds.get(group.key) ?? 0) + group.texts.length;
  }
  return [...groups.values()];
}

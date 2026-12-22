import type { ReactElement } from "react";
import { Badge, DisclosureChevron } from "@pte/ui";
import type { RubricDiffResponse } from "@pte/api-client";
import { groupChanges, type DiffGroup, type LevelTextChange, type TraitThresholds } from "../versionDiffGroups";
import { taskTypeLabel } from "../../questiongeneration/utils/taskTypeLabel";
import type { RubricEditText } from "../versionTypes";

interface VersionDiffPanelProps {
  diff: RubricDiffResponse;
  /** Trait names by "TASK_TYPE.TRAIT", so a group reads "Content" instead of a parameter path. */
  traitNames: ReadonlyMap<string, string>;
  /** The active rubric's level texts by "TASK_TYPE.TRAIT", so an unedited level is not reported as added. */
  activeLevels: ReadonlyMap<string, readonly string[]>;
  /** Pearson's level texts by "TASK_TYPE.TRAIT", so a level reset to Pearson is not reported as removed. */
  pearsonLevels?: ReadonlyMap<string, readonly string[]>;
  /** The active rubric's level thresholds by "TASK_TYPE.TRAIT", so a threshold edit reads as two full lists. */
  thresholds?: ReadonlyMap<string, TraitThresholds>;
  text: RubricEditText;
}

const fill = (template: string, values: Record<string, number>): string =>
  Object.entries(values).reduce((out, [key, value]) => out.replace(`{${key}}`, String(value)), template);

const TEXT_TONE = {
  added: "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40",
  removed: "border-rose-300 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40",
  before: "border-[var(--border-subtle)] text-[var(--ink-secondary)]",
  after: "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40",
} as const;

/** A short setting's box, toned like the level blocks: green when it is new, red when it is gone, amber when it changes. */
const FACT_TONE = {
  added: "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40",
  removed: "border-rose-300 bg-rose-50 dark:border-rose-700 dark:bg-rose-950/40",
  edited: "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40",
} as const;
const NO_VALUE = "—";
const factTone = (fact: { before: string; after: string }): keyof typeof FACT_TONE =>
  fact.before === NO_VALUE ? "added" : fact.after === NO_VALUE ? "removed" : "edited";

const TextBlock = ({ tone, label, value }: { tone: keyof typeof TEXT_TONE; label: string; value: string }): ReactElement => (
  <div className={`rounded-md border px-3 py-2 text-sm ${TEXT_TONE[tone]}`}>
    <p className="mb-1 text-xs font-semibold uppercase">{label}</p>
    {/* Only the text that goes is struck through, not the label naming the level. */}
    <p className={`whitespace-pre-wrap ${tone === "removed" ? "line-through" : ""}`}>{value}</p>
  </div>
);

const LevelText = ({ change, text: T }: { change: LevelTextChange; text: RubricEditText }): ReactElement => {
  const level = fill(T.diffLevel, { level: change.level });
  if (change.before === null) return <TextBlock tone="added" label={`${level} · ${T.diffAdded}`} value={change.after ?? ""} />;
  if (change.after === null) return <TextBlock tone="removed" label={`${level} · ${T.diffRemoved}`} value={change.before} />;
  return <div className="space-y-1">
    <p className="text-xs font-semibold">{`${level} · ${T.diffEdited}`}</p>
    <TextBlock tone="before" label={T.before} value={change.before} />
    <TextBlock tone="after" label={T.after} value={change.after} />
  </div>;
};

const Group = ({ group, text: T }: { group: DiffGroup; text: RubricEditText }): ReactElement => (
  // As the other folding sections: the chevron points up while open and down once folded.
  <details className="rounded-lg border border-[var(--border-subtle)] [&[open]>summary>span:last-child_svg]:rotate-180" open>
    <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-sm marker:hidden
      transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action)]
      [&::-webkit-details-marker]:hidden">
      {group.taskType && <span className="text-[var(--ink-secondary)]">{taskTypeLabel(group.taskType)}</span>}
      <span className="font-semibold">{group.title}</span>
      <Badge>{fill(T.diffCount, { count: group.count })}</Badge>
      <span className="ml-auto"><DisclosureChevron /></span>
    </summary>
    <div className="space-y-3 border-t border-[var(--border-subtle)] px-3 py-3">
      {group.facts.length > 0 && <ul className="flex flex-wrap gap-2">
        {group.facts.map((fact) => <li key={fact.what} className={`rounded-md border px-2 py-1 text-sm ${FACT_TONE[factTone(fact)]}`}>
          <span className="text-[var(--ink-secondary)]">{fact.what}</span>{" "}
          <span className="text-[var(--ink-secondary)] line-through">{fact.before}</span>{" → "}
          <span className="font-semibold text-[var(--ink-primary)]">{fact.after}</span>
        </li>)}
      </ul>}
      {group.texts.map((change) => <LevelText key={change.level} change={change} text={T} />)}
    </div>
  </details>
);

/** What the version changes, grouped by trait: short settings as chips, level descriptions as full-width blocks. */
export const VersionDiffPanel = ({ diff, traitNames, activeLevels, pearsonLevels, thresholds, text: T }: VersionDiffPanelProps): ReactElement => {
  if (diff.changes.length === 0) return <p>{T.noChanges}</p>;
  const groups = groupChanges(diff.changes, traitNames, T, activeLevels, pearsonLevels, thresholds);
  if (groups.length === 0) return <p>{T.noChanges}</p>;
  const count = groups.reduce((sum, group) => sum + group.count, 0);
  return <section className="space-y-2">
    <p className="text-sm text-[var(--ink-secondary)]">{fill(T.diffSummary, { count, groups: groups.length })}</p>
    {groups.map((group) => <Group key={group.key} group={group} text={T} />)}
  </section>;
};

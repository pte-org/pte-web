import { Fragment, type ReactNode } from "react";
import type { ScoreTemplateItemRequest } from "@pte/api-client";
import { Button, Chip, TableNumberInput, TrashIcon, type DataTableColumn } from "@pte/ui";
import { sectionTone } from "@/lib/chipTones";
import { SKILLS } from "../constants";
import { MIN_QUESTION_COUNT, parseCount, parseSeconds, type CountField, type TimeField } from "../utils/counts";
import { isSharedClockSection } from "../utils/partTimes";
import type { PoolSlot } from "../utils/pool";
import { formatSeconds, type TimeUnits } from "../utils/templateDisplay";
import { WEIGHT_FIELD } from "../utils/weights";
import { taskTypeLabel } from "../utils/taskTypeLabel";

export type TemplateTableView = "STRUCTURE" | "WEIGHTS";
type Skill = (typeof SKILLS)[number];

/** Number columns stay narrow so the leading task type column takes the slack instead of spreading them apart. */
const STRUCTURE_COLUMN_CLASS = "w-44";
const WEIGHT_COLUMN_CLASS = "w-32";

/** Read-only structure view: the name takes a quarter, the skill follows it, numbers share the rest and line up on the right. */
const READ_ONLY_TASK_CLASS = "w-1/4";
const READ_ONLY_SKILL_CLASS = "w-1/6";
const READ_ONLY_NUMBER_HEADER = "w-1/6 text-right";
const READ_ONLY_NUMBER_CELL = "w-1/6 text-right tabular-nums";
const READ_ONLY_WEIGHT_HEADER = "w-24 text-right";
const READ_ONLY_WEIGHT_CELL = "w-24 text-right tabular-nums";

const compactColumns = <TRow,>(
  columns: DataTableColumn<TRow>[],
  widthClass: string,
): DataTableColumn<TRow>[] =>
  columns.map((column, index) =>
    index === 0
      ? { ...column, sortable: false }
      : { ...column, sortable: false, headerClassName: widthClass, cellClassName: widthClass },
  );

interface ColumnOptions {
  view: TemplateTableView;
  /** Name each row's section as a chip, which the "All" tab needs and a single skill's tab does not. */
  showSection: boolean;
  editable: boolean;
  headers: { task: string; skill: string; count: string; pool: string; prep: string; response: string; partTimed: string };
  skillLabels: Record<Skill, string>;
  sectionLabel: (section: string) => string;
  pool?: ReadonlyMap<string, PoolSlot>;
  poolCopy: { ok: string; short: string };
  timeUnits: TimeUnits;
  weightLockedText: string;
  isWeightLocked: (taskTypeKey: string, skill: Skill) => boolean;
  onWeightChange: (taskTypeKey: string, skill: Skill, value: number) => void;
  countLabels: Record<CountField, string>;
  countInvalidText: string;
  onCountChange: (taskTypeKey: string, field: CountField, value: number) => void;
  onTimeChange: (taskTypeKey: string, field: TimeField, seconds: number) => void;
  removeLabel: string;
  onRemove: (taskTypeKey: string) => void;
}

const poolChip = (slot: PoolSlot | undefined, copy: { ok: string; short: string }): ReactNode => {
  if (!slot) return <span className="text-[var(--ink-muted)]">—</span>;
  const title = slot.ready
    ? copy.ok
    : copy.short
        .replace("{available}", String(slot.available))
        .replace("{required}", String(slot.required));
  return (
    <span title={title}>
      <Chip tone={slot.ready ? "mint" : "blush"} size="sm">
        {slot.available}/{slot.required}
      </Chip>
    </span>
  );
};

const COUNT_FIELDS: readonly CountField[] = ["minCount", "maxCount"];

/** The question count as text when read-only, or a min–max pair of inputs on a draft. */
const countCell = (item: ScoreTemplateItemRequest, options: ColumnOptions): ReactNode => {
  if (!options.editable) {
    return item.minCount === item.maxCount ? item.maxCount : `${item.minCount}–${item.maxCount}`;
  }
  const invalid = item.minCount > item.maxCount;
  return (
    <span className="flex items-center gap-1" title={invalid ? options.countInvalidText : undefined}>
      {COUNT_FIELDS.map((field, index) => (
        <Fragment key={field}>
          {index > 0 && <span aria-hidden="true">–</span>}
          <TableNumberInput
            min={MIN_QUESTION_COUNT}
            step="1"
            aria-label={`${item.taskTypeKey} ${options.countLabels[field]}`}
            aria-invalid={invalid || undefined}
            value={item[field]}
            onChange={(event) =>
              options.onCountChange(item.taskTypeKey, field, parseCount(event.target.value))
            }
          />
        </Fragment>
      ))}
    </span>
  );
};

/**
 * A task type's own prep or response time: a seconds field on a draft, text when read-only. Reading and Listening
 * items have no time of their own; they share their part's time, set in the duration panel.
 */
const timeCell = (item: ScoreTemplateItemRequest, field: TimeField, label: string, options: ColumnOptions): ReactNode => {
  if (isSharedClockSection(item.section)) {
    return <span className="text-xs text-[var(--ink-muted)]">{options.headers.partTimed}</span>;
  }
  if (!options.editable) return formatSeconds(item[field], options.timeUnits);
  return (
    <span className="flex items-center gap-1">
      <TableNumberInput
        min={0}
        step="1"
        aria-label={`${item.taskTypeKey} ${label}`}
        value={item[field]}
        onChange={(event) => options.onTimeChange(item.taskTypeKey, field, parseSeconds(event.target.value))}
      />
      <span className="text-xs text-[var(--ink-muted)]">{options.timeUnits.second}</span>
    </span>
  );
};

/** Columns of the template table: the exam structure (counts, stock) or the weights of every skill. */
export const buildTemplateColumns = (
  options: ColumnOptions,
): DataTableColumn<ScoreTemplateItemRequest>[] => {
  const readOnly = !options.editable;
  const task: DataTableColumn<ScoreTemplateItemRequest> = {
    key: "task",
    label: options.headers.task,
    header: options.headers.task,
    headerClassName: readOnly && options.view === "STRUCTURE" ? READ_ONLY_TASK_CLASS : undefined,
    cellClassName: readOnly && options.view === "STRUCTURE" ? READ_ONLY_TASK_CLASS : undefined,
    cell: (item) => (
      <div className="min-w-40">
        <span className="block text-sm font-medium" title={item.taskTypeKey}>{taskTypeLabel(item.taskTypeKey)}</span>
        {readOnly && (
          <span className="block font-mono text-xs text-[var(--ink-muted)] [overflow-wrap:anywhere]">{item.taskTypeKey}</span>
        )}
        {options.showSection && !readOnly && (
          <Chip tone={sectionTone(item.section)} size="sm">
            {options.sectionLabel(item.section)}
          </Chip>
        )}
      </div>
    ),
  };
  // A locked template gets the skill as a column of its own, right after the name.
  const skillColumn: DataTableColumn<ScoreTemplateItemRequest> = {
    key: "skill",
    label: options.headers.skill,
    header: options.headers.skill,
    headerClassName: options.view === "STRUCTURE" ? READ_ONLY_SKILL_CLASS : "w-32",
    cellClassName: options.view === "STRUCTURE" ? READ_ONLY_SKILL_CLASS : "w-32",
    cell: (item) => (
      <Chip tone={sectionTone(item.section)} size="sm">
        {options.sectionLabel(item.section)}
      </Chip>
    ),
  };
  if (options.view === "WEIGHTS") {
    const weights = SKILLS.map((skill): DataTableColumn<ScoreTemplateItemRequest> => ({
      key: skill,
      label: options.skillLabels[skill],
      header: options.skillLabels[skill],
      ...(readOnly ? { headerClassName: READ_ONLY_WEIGHT_HEADER, cellClassName: READ_ONLY_WEIGHT_CELL } : {}),
      cell: (item) => {
        if (readOnly) {
          const weight = item[WEIGHT_FIELD[skill]];
          return weight ? String(weight) : <span className="text-[var(--ink-muted)]">—</span>;
        }
        const locked = options.isWeightLocked(item.taskTypeKey, skill);
        return (
          // The tooltip sits on a wrapper: a disabled input does not reliably show its own title.
          <span title={locked ? options.weightLockedText : undefined}>
            <TableNumberInput
              min={0}
              max={100}
              step="0.01"
              disabled={!options.editable || locked}
              aria-label={`${item.taskTypeKey} ${options.skillLabels[skill]}`}
              value={item[WEIGHT_FIELD[skill]]}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                options.onWeightChange(
                  item.taskTypeKey,
                  skill,
                  Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                );
              }}
            />
          </span>
        );
      },
    }));
    return readOnly
      ? [task, skillColumn, ...weights].map((column) => ({ ...column, sortable: false }))
      : compactColumns([task, ...weights], WEIGHT_COLUMN_CLASS);
  }
  const pool = options.pool;
  const structure: DataTableColumn<ScoreTemplateItemRequest>[] = [
    task,
    {
      key: "count",
      label: options.headers.count,
      header: options.headers.count,
      cell: (item) => countCell(item, options),
    },
    ...(pool
      ? [
          {
            key: "pool",
            label: options.headers.pool,
            header: options.headers.pool,
            cell: (item: ScoreTemplateItemRequest) =>
              poolChip(pool.get(item.taskTypeKey), options.poolCopy),
          },
        ]
      : []),
    {
      key: "prepSeconds",
      label: options.headers.prep,
      header: options.headers.prep,
      cell: (item) => timeCell(item, "prepSeconds", options.headers.prep, options),
    },
    {
      key: "responseSeconds",
      label: options.headers.response,
      header: options.headers.response,
      cell: (item) => timeCell(item, "responseSeconds", options.headers.response, options),
    },
  ];
  if (readOnly) {
    const [first, ...rest] = structure;
    return [
      { ...first, sortable: false },
      skillColumn,
      ...rest.map((column) => ({
        ...column,
        sortable: false,
        headerClassName: READ_ONLY_NUMBER_HEADER,
        cellClassName: READ_ONLY_NUMBER_CELL,
      })),
    ];
  }
  return compactColumns(structure, STRUCTURE_COLUMN_CLASS);
};

/** The trash button at the end of a row; hosts remove a task type in one click. */
export const removeRowButton = (
  options: Pick<ColumnOptions, "removeLabel" | "onRemove">,
  item: ScoreTemplateItemRequest,
): ReactNode => (
  // Quiet until it is pointed at, so a column of red bins does not draw the eye or invite a stray click.
  <Button
    variant="secondary"
    appearance="ghost"
    size="sm"
    iconOnly
    className="text-[var(--ink-muted)] hover:bg-[var(--blush-tint)]! hover:text-[var(--blush-action)]!"
    aria-label={options.removeLabel}
    onClick={() => options.onRemove(item.taskTypeKey)}
  >
    <TrashIcon className="h-4 w-4" />
  </Button>
);

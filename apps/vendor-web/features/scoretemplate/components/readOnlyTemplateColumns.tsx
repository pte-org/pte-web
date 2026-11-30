import type { ReactElement } from "react";
import { Chip, type DataTableColumn } from "@pte/ui";
import { sectionTone } from "../../../lib/chipTones";
import { isSharedClockSection } from "../partTimes";
import type { ScoreTemplateTableRow, ScoreTemplateTableView } from "./scoreTemplateTableColumns";

const SECONDS_PER_MINUTE = 60;
/** Structure view: the name takes a quarter and the skill sits right after it, so the gap between them stays small. */
const NUMBER_CELL = "w-1/6 text-right tabular-nums";
const NUMBER_HEADER = "w-1/6 text-right";
/** Five weight columns: narrower, so the task name is not squeezed. */
const WEIGHT_CELL = "w-20 text-right tabular-nums";
const WEIGHT_HEADER = "w-20 text-right";

export interface ReadOnlyColumnOptions {
  view: ScoreTemplateTableView;
  headers: {
    taskType: string;
    skill: string;
    questions: string;
    prep: string;
    response: string;
    overall: string;
    speaking: string;
    writing: string;
    reading: string;
    listening: string;
  };
  /** "Part time": shown instead of a number where the part's own clock runs. */
  partTimed: string;
  secondsUnit: string;
  minutesUnit: string;
  getSectionLabel: (section: string) => string;
  getTaskLabel: (code: string) => string;
}

const Dash = (): ReactElement => <span className="text-[var(--ink-muted)]">—</span>;

/** 35 -> "35 seconds", 600 -> "10 minutes", 90 -> "90 seconds"; a dash for none. */
export const formatDuration = (seconds: number, secondsUnit: string, minutesUnit: string): string | null => {
  if (!seconds) return null;
  return seconds >= SECONDS_PER_MINUTE && seconds % SECONDS_PER_MINUTE === 0
    ? `${seconds / SECONDS_PER_MINUTE} ${minutesUnit}`
    : `${seconds} ${secondsUnit}`;
};

/** "2" when the minimum is the maximum, else "6 – 7". */
export const formatCountRange = (min: number, max: number): string => (min === max ? String(min) : `${min} – ${max}`);

/** Columns of the read-only template: readable task name, skill in its own column, numbers lined up on the right. */
export const buildReadOnlyColumns = ({
  view,
  headers,
  partTimed,
  secondsUnit,
  minutesUnit,
  getSectionLabel,
  getTaskLabel,
}: ReadOnlyColumnOptions): DataTableColumn<ScoreTemplateTableRow>[] => {
  const numeric = (
    key: string,
    header: string,
    cell: (row: ScoreTemplateTableRow) => ReactElement | string,
    narrow = false,
  ): DataTableColumn<ScoreTemplateTableRow> => ({
    key,
    header,
    sortable: false,
    headerClassName: narrow ? WEIGHT_HEADER : NUMBER_HEADER,
    cellClassName: narrow ? WEIGHT_CELL : NUMBER_CELL,
    cell,
  });
  const leading: DataTableColumn<ScoreTemplateTableRow>[] = [
    {
      key: "taskType",
      header: headers.taskType,
      sortable: false,
      headerClassName: view === "STRUCTURE" ? "w-1/4" : undefined,
      cellClassName: view === "STRUCTURE" ? "w-1/4" : undefined,
      cell: (row) => {
        const code = row.item.taskTypeKey || row.item.taskType || "";
        return (
          <div className="min-w-0">
            <span className="block text-sm font-medium text-[var(--ink-primary)]">{getTaskLabel(code)}</span>
            <span className="block font-mono text-xs text-[var(--ink-muted)] [overflow-wrap:anywhere]">{code}</span>
          </div>
        );
      },
    },
    {
      key: "skill",
      header: headers.skill,
      sortable: false,
      headerClassName: view === "STRUCTURE" ? "w-1/6" : "w-32",
      cellClassName: view === "STRUCTURE" ? "w-1/6" : "w-32",
      cell: (row) => (
        <Chip tone={sectionTone(row.item.section)} size="sm">
          {getSectionLabel(row.item.section)}
        </Chip>
      ),
    },
  ];
  const weight = (field: "overallWeight" | "speakingWeight" | "writingWeight" | "readingWeight" | "listeningWeight", header: string) =>
    numeric(field, header, (row) => (Number(row.item[field]) === 0 ? <Dash /> : String(row.item[field])), true);
  if (view === "WEIGHTS") {
    return [
      ...leading,
      weight("overallWeight", headers.overall),
      weight("speakingWeight", headers.speaking),
      weight("writingWeight", headers.writing),
      weight("readingWeight", headers.reading),
      weight("listeningWeight", headers.listening),
    ];
  }
  // Reading and Listening items share their part's clock, so a number of seconds would mislead.
  const timeCell = (seconds: number, section: string): ReactElement | string => {
    if (isSharedClockSection(section)) {
      return (
        <Chip tone="neutral" outlined size="sm" className="whitespace-nowrap">
          {partTimed}
        </Chip>
      );
    }
    return formatDuration(seconds, secondsUnit, minutesUnit) ?? <Dash />;
  };
  return [
    ...leading,
    numeric("questionCount", headers.questions, (row) => formatCountRange(Number(row.item.minCount), Number(row.item.maxCount))),
    numeric("prepSeconds", headers.prep, (row) => timeCell(Number(row.item.prepSeconds), row.item.section)),
    numeric("responseSeconds", headers.response, (row) => timeCell(Number(row.item.responseSeconds), row.item.section)),
  ];
};

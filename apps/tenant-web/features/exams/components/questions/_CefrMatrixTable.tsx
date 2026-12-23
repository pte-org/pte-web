"use client";

import type { ReactElement } from "react";
import { Chip, cn } from "@pte/ui";
import { cefrTone } from "@/lib/chipTones";
import { SKILL_TONES } from "../../constants/attemptReviews";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";
import { UNCLASSIFIED, type CefrCell, type CefrMatrix } from "../../utils/examQuestions";

interface CefrMatrixTableProps {
  matrix: CefrMatrix;
  selectedSkill: string;
  selectedLevel: string;
  onSelect: (skill: string, level: string) => void;
}

const cellTone = ({ actual, quota }: CefrCell): string => {
  if (quota === null) return "text-[var(--ink-primary)]";
  if (actual === quota) return "bg-[var(--mint-tint)] text-[var(--mint-action)]";
  return actual < quota
    ? "bg-[var(--blush-tint)] text-[var(--blush-action)]"
    : "bg-[var(--cream-tint)] text-[var(--cream-action)]";
};

const cellText = ({ actual, quota }: CefrCell): string =>
  quota === null ? String(actual) : `${actual}/${quota}`;

/** Every cell has a border, and every other row a tint, so a number is easy to trace to its row and column. */
const TABLE_CLASS =
  "w-full min-w-[36rem] border-collapse text-center text-sm tabular-nums [&_td]:border [&_td]:border-[var(--shell-border)] [&_td]:p-1 [&_th]:border [&_th]:border-[var(--shell-border)] [&_tr:nth-child(even)]:bg-[color-mix(in_srgb,var(--ink-primary)_7%,transparent)]";
/** The rounded frame draws the outer edge, so the cells along it leave theirs out. */
const OUTER_EDGE_CLASS =
  "[&_tr>*:first-child]:border-l-0 [&_tr>*:last-child]:border-r-0 [&_thead_th]:border-t-0 [&_tfoot_tr:last-child>*]:border-b-0";
const HEAD_CLASS = "px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]";

const signed = (points: number): string => (points > 0 ? `+${points}%` : `${points}%`);

const NOTHING_TO_COMPARE = "–";

const percentOrDash = (percent: number | null): string =>
  percent === null ? NOTHING_TO_COMPARE : `${percent}%`;

const differenceTone = (points: number | null): string => {
  if (points === null) return "text-[var(--ink-muted)]";
  if (points === 0) return "text-[var(--mint-action)]";
  return points < 0 ? "text-[var(--blush-action)]" : "text-[var(--cream-action)]";
};

interface ShareRowProps {
  label: string;
  values: string[];
  tones?: string[];
  total?: string;
}

const ShareRow = ({ label, values, tones, total }: ShareRowProps): ReactElement => (
  <tr className="text-[var(--ink-primary)]">
    <th scope="row" className={cn(HEAD_CLASS, "text-left")}>
      {label}
    </th>
    {values.map((value, index) => (
      <td key={index} className={cn("font-medium", tones?.[index])}>
        {value}
      </td>
    ))}
    <td className="font-medium text-[var(--ink-secondary)]">{total}</td>
  </tr>
);

export const CefrMatrixTable = ({
  matrix,
  selectedSkill,
  selectedLevel,
  onSelect,
}: CefrMatrixTableProps): ReactElement => {
  const text = useExamQuestionText();
  const levelLabel = (level: string): string => (level === UNCLASSIFIED ? text("unclassified") : level);
  const hasTarget = matrix.shares.some((share) => share.target !== null);
  const differences = matrix.shares.map((share) =>
    share.target === null ? null : share.actual - share.target,
  );
  const wholeExam = matrix.levels.map((level, index): CefrCell => {
    const column = matrix.rows.map((row) => row.cells[index]);
    return {
      level,
      actual: column.reduce((sum, cell) => sum + cell.actual, 0),
      quota: column.every((cell) => cell.quota === null)
        ? null
        : column.reduce((sum, cell) => sum + (cell.quota ?? 0), 0),
    };
  });

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--shell-border)]">
      <table className={cn(TABLE_CLASS, OUTER_EDGE_CLASS)}>
        <thead className="bg-[color-mix(in_srgb,var(--ink-primary)_12%,transparent)]">
          <tr>
            <th scope="col" className={cn(HEAD_CLASS, "text-left")}>
              {text("matrixSkill")}
            </th>
            {matrix.levels.map((level) => (
              <th key={level} scope="col" className={HEAD_CLASS}>
                <Chip tone={cefrTone(level)} size="sm">
                  {levelLabel(level)}
                </Chip>
              </th>
            ))}
            <th scope="col" className={HEAD_CLASS}>
              {text("matrixTotal")}
            </th>
          </tr>
        </thead>
        <tbody>
          {matrix.rows.map((row) => (
            <tr key={row.skill}>
              <th scope="row" className="px-3 py-2 text-left">
                <span
                  className={cn("rounded-full px-2.5 py-1 text-xs font-medium", SKILL_TONES[row.skill])}
                >
                  {row.skill}
                </span>
              </th>
              {row.cells.map((cell) => {
                const values = {
                  skill: row.skill,
                  level: levelLabel(cell.level),
                  actual: cell.actual,
                  quota: cell.quota ?? 0,
                };
                const selected = selectedSkill === row.skill && selectedLevel === cell.level;
                return (
                  <td key={cell.level}>
                    {cell.actual === 0 && !cell.quota ? (
                      <span className="text-[var(--ink-muted)]">–</span>
                    ) : (
                      <button
                        type="button"
                        aria-pressed={selected}
                        aria-label={text(cell.quota === null ? "matrixCell" : "matrixCellPlanned", values)}
                        disabled={cell.actual === 0}
                        onClick={() => onSelect(row.skill, cell.level)}
                        className={cn(
                          "h-9 w-full rounded-md font-semibold transition-[filter,box-shadow] hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] disabled:cursor-default disabled:hover:brightness-100",
                          cellTone(cell),
                          selected && "ring-2 ring-[var(--brand)]",
                        )}
                      >
                        {cellText(cell)}
                      </button>
                    )}
                  </td>
                );
              })}
              <td className="font-semibold text-[var(--ink-primary)]">{row.total}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-t-[var(--control-border)]">
          <tr className="text-[var(--ink-secondary)]">
            <th scope="row" className={cn(HEAD_CLASS, "text-left")}>
              {text("matrixWholeExam")}
            </th>
            {wholeExam.map((cell) => (
              <td key={cell.level} className="font-medium">
                {cellText(cell)}
              </td>
            ))}
            <td className="font-semibold text-[var(--ink-primary)]">
              {matrix.rows.reduce((sum, row) => sum + row.total, 0)}
            </td>
          </tr>
          <ShareRow
            label={text("shareActual")}
            values={matrix.shares.map((share) => `${share.actual}%`)}
            total="100%"
          />
          {hasTarget && (
            <>
              <ShareRow
                label={text("shareTarget")}
                values={matrix.shares.map((share) => percentOrDash(share.target))}
                total="100%"
              />
              <ShareRow
                label={text("shareDifference")}
                values={differences.map((points) => (points === null ? NOTHING_TO_COMPARE : signed(points)))}
                tones={differences.map(differenceTone)}
              />
            </>
          )}
        </tfoot>
      </table>
    </div>
  );
};

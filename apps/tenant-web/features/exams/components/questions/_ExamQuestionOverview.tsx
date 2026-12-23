"use client";

import { useMemo, useState, type ReactElement } from "react";
import type { ExamPreviewResponse } from "@pte/api-client";
import { Badge, ChevronDownIcon, cn, Disclosure, useLocale } from "@pte/ui";
import { taskTypeLabel } from "@/features/hostTemplates/utils/taskTypeLabel";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";
import {
  buildCefrMatrix,
  groupFallbacks,
  issuesOf,
  NO_FILTERS,
  UNCLASSIFIED,
  type QuestionFilters,
} from "../../utils/examQuestions";
import { CefrMatrixTable } from "./_CefrMatrixTable";

interface ExamQuestionOverviewProps {
  preview: ExamPreviewResponse;
  reportedCount: number;
  filters: QuestionFilters;
  onFilter: (filters: QuestionFilters) => void;
}

interface Stat {
  label: string;
  value: string;
  alert?: boolean;
  onClick?: () => void;
}

const SECONDS_PER_MINUTE = 60;
const MATRIX_ID = "exam-cefr-matrix";

const StatItem = ({ label, value, alert, onClick }: Stat): ReactElement => {
  const content = (
    <>
      <span
        className={cn(
          "block text-2xl font-semibold tabular-nums",
          alert ? "text-[var(--blush-action)]" : "text-[var(--ink-primary)]",
        )}
      >
        {value}
      </span>
      <span className="text-xs text-[var(--ink-secondary)]">{label}</span>
    </>
  );
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md text-left underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
    >
      {content}
    </button>
  ) : (
    <div>{content}</div>
  );
};

/** What the exam is made of, and whether that is what it was built to be. */
export const ExamQuestionOverview = ({
  preview,
  reportedCount,
  filters,
  onFilter,
}: ExamQuestionOverviewProps): ReactElement => {
  const { t } = useLocale();
  const text = useExamQuestionText();
  const [matrixOpen, setMatrixOpen] = useState(true);
  const { composition, items } = preview;
  const matrix = useMemo(() => buildCefrMatrix(items, composition), [items, composition]);
  const fallbacks = useMemo(() => groupFallbacks(composition), [composition]);
  const template = composition?.template;
  const hasTarget = matrix.shares.some((share) => share.target !== null);
  const hint = [
    matrix.hasPlan ? text("matrixHint") : hasTarget && text("matrixHintShares"),
    composition?.customCefrMix && text("matrixCustomMix"),
  ]
    .filter(Boolean)
    .join(" ");
  const issueCount = items.filter((item) => issuesOf(item).length > 0).length;
  const levelLabel = (level: string): string => (level === UNCLASSIFIED ? text("unclassified") : level);

  const stats: Stat[] = [
    { label: text("statQuestions"), value: String(items.length) },
    ...(composition?.totalSeconds
      ? [
          {
            label: text("statDuration"),
            value: text("minutes", { count: Math.round(composition.totalSeconds / SECONDS_PER_MINUTE) }),
          },
        ]
      : []),
    ...(typeof composition?.repeatedQuestions === "number"
      ? [{ label: text("statRepeated"), value: String(composition.repeatedQuestions) }]
      : []),
    {
      label: text("statIssues"),
      value: String(issueCount),
      alert: issueCount > 0,
      onClick: issueCount > 0 ? () => onFilter({ ...NO_FILTERS, status: "ISSUES" }) : undefined,
    },
    {
      label: text("statReported"),
      value: String(reportedCount),
      onClick: reportedCount > 0 ? () => onFilter({ ...NO_FILTERS, status: "REPORTED" }) : undefined,
    },
  ];

  const selectCell = (skill: string, level: string): void => {
    const alreadySelected = filters.skill === skill && filters.cefr === level;
    onFilter(alreadySelected ? NO_FILTERS : { ...NO_FILTERS, skill, cefr: level });
  };

  return (
    <header className="flex flex-col gap-5 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-subtle)] p-4">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            {t("tenant.examQuestions.title", "Exam questions")}
          </h3>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {template
              ? text(template.ownedByCentre ? "templateOwn" : "templateDefault", {
                  name: template.name,
                  version: template.version,
                })
              : preview.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {stats.map((stat) => (
            <StatItem key={stat.label} {...stat} />
          ))}
        </div>
      </div>

      <section className="flex flex-col gap-2 rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <h4>
            <button
              type="button"
              aria-expanded={matrixOpen}
              aria-controls={MATRIX_ID}
              onClick={() => setMatrixOpen((open) => !open)}
              className="flex items-center gap-1 rounded-md text-sm font-semibold text-[var(--ink-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
            >
              {text("matrixTitle")}
              <ChevronDownIcon
                className={cn(
                  "h-4 w-4 text-[var(--ink-secondary)] transition-transform",
                  matrixOpen && "-rotate-180",
                )}
              />
            </button>
          </h4>
          {matrix.hasPlan && (
            <Badge variant={matrix.offPlan === 0 ? "success" : "warning"}>
              {matrix.offPlan === 0
                ? text("matrixMatched")
                : text("matrixOff", { count: matrix.offPlan })}
            </Badge>
          )}
        </div>
        {matrixOpen && (
          <div id={MATRIX_ID} className="flex flex-col gap-2">
            {hint && <p className="text-xs text-[var(--ink-secondary)]">{hint}</p>}
            <CefrMatrixTable
              matrix={matrix}
              selectedSkill={filters.skill}
              selectedLevel={filters.cefr}
              onSelect={selectCell}
            />
            {fallbacks.length > 0 && (
              <Disclosure
                title={text("fallbackTitle", {
                  count: fallbacks.reduce((sum, group) => sum + group.count, 0),
                })}
              >
                <ul className="flex flex-col gap-1 px-2 pb-2 text-sm text-[var(--ink-secondary)]">
                  {fallbacks.map((group) => (
                    <li key={`${group.taskTypeKey}-${group.wanted}-${group.used}`}>
                      {text("fallbackLine", {
                        task: taskTypeLabel(group.taskTypeKey),
                        wanted: levelLabel(group.wanted),
                        used: levelLabel(group.used),
                        count: group.count,
                      })}
                    </li>
                  ))}
                </ul>
              </Disclosure>
            )}
          </div>
        )}
      </section>
    </header>
  );
};

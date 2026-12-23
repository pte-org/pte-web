"use client";

import { useMemo, type ReactElement } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ExamGradingStatusResponse } from "@pte/api-client";
import { Badge, Select, useLocale, type DataTableColumn } from "@pte/ui";
import { useExamGradingStatuses } from "../api/examGrading";
import { EXAM_GRADING_TEXT, EXAM_GRADING_VARIANT } from "../constants";
import type { ExamSession } from "../types";
import {
  EXAM_GRADING_FILTERS,
  EXAM_GRADING_PARAM,
  filterByGradingStage,
  gradingBadgeOf,
  gradingCountOf,
  parseGradingFilter,
  type ExamGradingFilter,
} from "../utils/examGrading";

interface ExamGradingColumn {
  /** The exams in the stage chosen in the address, or every exam when none is chosen. */
  sessions: ExamSession[];
  column: DataTableColumn<ExamSession>;
  filter: ReactElement;
}

/**
 * The exam list's grading stage: a column with a badge per exam and a filter kept in the address (`?grading=`), so
 * the dashboard's to-do items open the list already narrowed to the exams that need that work.
 */
export function useExamGradingColumn(sessions: readonly ExamSession[]): ExamGradingColumn {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: statuses = EMPTY_STATUSES } = useExamGradingStatuses();
  const filter = parseGradingFilter(searchParams.get(EXAM_GRADING_PARAM));
  const filtered = useMemo(() => filterByGradingStage(sessions, statuses, filter), [filter, sessions, statuses]);

  const label = (stage: ExamGradingFilter): string =>
    t(`tenant.examGrading.${stage.toLowerCase()}`, EXAM_GRADING_TEXT[stage]);
  const choose = (value: string): void => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(EXAM_GRADING_PARAM, value);
    else params.delete(EXAM_GRADING_PARAM);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return {
    sessions: filtered,
    column: {
      key: "grading",
      header: t("tenant.examGrading.column", EXAM_GRADING_TEXT.COLUMN),
      className: "whitespace-nowrap",
      cell: (session) => {
        const stage = gradingBadgeOf(session, statuses, filter);
        if (!stage) return null;
        const count = gradingCountOf(statuses.get(session.id), stage);
        return (
          <Badge variant={EXAM_GRADING_VARIANT[stage]}>
            {count === null ? label(stage) : `${label(stage)} · ${count}`}
          </Badge>
        );
      },
    },
    filter: (
      <Select
        aria-label={t("tenant.examGrading.column", EXAM_GRADING_TEXT.COLUMN)}
        value={filter ?? ""}
        options={[
          { value: "", label: t("tenant.examGrading.all", EXAM_GRADING_TEXT.ALL) },
          ...EXAM_GRADING_FILTERS.map((stage) => ({ value: stage, label: label(stage) })),
        ]}
        onChange={(event) => choose(event.target.value)}
        size="md"
        variant="table"
        className="min-w-[180px]"
      />
    ),
  };
}

const EMPTY_STATUSES: ReadonlyMap<string, ExamGradingStatusResponse> = new Map();

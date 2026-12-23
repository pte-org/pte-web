"use client";

import { useMemo, type ReactElement } from "react";
import type { ExamPreviewItem } from "@pte/api-client";
import { Select, TableSearchControl } from "@pte/ui";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";
import {
  levelsOf,
  skillsOf,
  UNCLASSIFIED,
  type QuestionFilters,
  type QuestionStatusFilter,
} from "../../utils/examQuestions";

interface ExamQuestionFiltersProps {
  items: ExamPreviewItem[];
  filters: QuestionFilters;
  onChange: (filters: QuestionFilters) => void;
}

export const ExamQuestionFilters = ({
  items,
  filters,
  onChange,
}: ExamQuestionFiltersProps): ReactElement => {
  const text = useExamQuestionText();
  const taskOptions = useMemo(() => {
    const names = new Map(
      items
        .filter((item) => !filters.skill || item.section === filters.skill)
        .map((item) => [item.taskType, item.taskTypeDisplayName || item.taskType]),
    );
    return [...names].map(([value, label]) => ({ value, label }));
  }, [items, filters.skill]);

  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
      <TableSearchControl
        ariaLabel={text("searchPlaceholder")}
        placeholder={text("searchPlaceholder")}
        value={filters.search}
        onChange={(search) => onChange({ ...filters, search })}
      />
      <Select
        aria-label={text("filterSkill")}
        value={filters.skill}
        options={[
          { value: "", label: text("allSkills") },
          ...skillsOf(items).map((skill) => ({ value: skill, label: skill })),
        ]}
        onChange={(event) => onChange({ ...filters, skill: event.target.value, taskType: "" })}
      />
      <Select
        aria-label={text("filterTask")}
        value={filters.taskType}
        options={[{ value: "", label: text("allTasks") }, ...taskOptions]}
        onChange={(event) => onChange({ ...filters, taskType: event.target.value })}
      />
      <Select
        aria-label={text("filterCefr")}
        value={filters.cefr}
        options={[
          { value: "", label: text("allLevels") },
          ...levelsOf(items).map((level) => ({
            value: level,
            label: level === UNCLASSIFIED ? text("unclassified") : level,
          })),
        ]}
        onChange={(event) => onChange({ ...filters, cefr: event.target.value })}
      />
      <Select
        aria-label={text("filterStatus")}
        value={filters.status}
        options={[
          { value: "", label: text("allStatuses") },
          { value: "ISSUES", label: text("statIssues") },
          { value: "REPORTED", label: text("statReported") },
        ]}
        onChange={(event) =>
          onChange({ ...filters, status: event.target.value as QuestionStatusFilter })
        }
      />
    </div>
  );
};

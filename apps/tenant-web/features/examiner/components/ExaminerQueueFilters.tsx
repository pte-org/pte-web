"use client";

import type { ReactElement } from "react";
import type { ExaminerQueueStatus } from "@pte/api-client";
import { DateRangePicker, Select } from "@pte/ui";
import type { ExaminerListState } from "../constants";
import type { UpdateExaminerList } from "../hooks/useExaminerListState";
import type { ExaminerWorkspaceText } from "../hooks/useExaminerWorkspaceText";

interface ExaminerQueueFiltersProps {
  state: ExaminerListState;
  /** Label of the unfiltered status option, which names what the list holds. */
  allStatusLabel: string;
  text: ExaminerWorkspaceText;
  onChange: UpdateExaminerList;
}

export const ExaminerQueueFilters = ({
  state,
  allStatusLabel,
  text,
  onChange,
}: ExaminerQueueFiltersProps): ReactElement => {
  const statusOptions: Array<{ value: ExaminerQueueStatus; label: string }> = [
    { value: "ALL", label: allStatusLabel },
    { value: "PENDING", label: text.statusPending },
    { value: "IN_PROGRESS", label: text.statusInProgress },
    { value: "COMPLETED", label: text.statusCompleted },
  ];

  return (
    <>
      <Select
        aria-label={text.filterLabel}
        value={state.status}
        onChange={(event) => {
          const selected = statusOptions.find((option) => option.value === event.target.value);
          if (selected) onChange({ status: selected.value });
        }}
        options={statusOptions}
        variant="table"
      />
      <Select
        aria-label={text.sortLabel}
        value={state.sort}
        onChange={(event) => onChange({ sort: event.target.value })}
        options={[
          { value: "ASSIGNED_ASC", label: text.sortAssignedAsc },
          { value: "ASSIGNED_DESC", label: text.sortAssignedDesc },
        ]}
        variant="table"
      />
      <DateRangePicker
        ariaLabel={text.filterDateRange}
        value={{ from: state.fromDate, to: state.toDate }}
        onChange={(range) => onChange({ fromDate: range.from, toDate: range.to })}
        placeholder={text.filterDateRange}
        fromLabel={text.filterDateFrom}
        toLabel={text.filterDateTo}
        variant="table"
      />
    </>
  );
};

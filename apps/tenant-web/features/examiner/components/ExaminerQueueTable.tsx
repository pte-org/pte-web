"use client";

import { useMemo, type ReactElement } from "react";
import type { ExaminerQueueItemResponse } from "@pte/api-client";
import { Button, DataTable, type DataTableColumn } from "@pte/ui";
import type { ExaminerWorkspaceText } from "../hooks/useExaminerWorkspaceText";
import { formatAttemptNumber } from "../utils/attemptLabels";
import { getWorkspaceBlockingText } from "../utils/blockingReason";
import { formatAssignedAt } from "../utils/listParams";
import { ExaminerListFooter } from "./ExaminerListFooter";
import { ExaminerWorkStatusBadge } from "./ExaminerWorkStatusBadge";

interface ExaminerQueueTableProps {
  items: ExaminerQueueItemResponse[];
  text: ExaminerWorkspaceText;
  isLoading: boolean;
  isFetching: boolean;
  emptyTitle: string;
  search: string;
  totalItems: number;
  currentPage: number;
  totalPages: number;
  startingAttemptId: string | null;
  filters: ReactElement;
  onSearchChange: (value: string) => void;
  onStart: (item: ExaminerQueueItemResponse) => void;
  onOpen: (item: ExaminerQueueItemResponse) => void;
  onPageChange: (page: number) => void;
}

/** The attempts of one exam session. */
export const ExaminerQueueTable = ({
  items,
  text,
  isLoading,
  isFetching,
  emptyTitle,
  search,
  totalItems,
  currentPage,
  totalPages,
  startingAttemptId,
  filters,
  onSearchChange,
  onStart,
  onOpen,
  onPageChange,
}: ExaminerQueueTableProps): ReactElement => {
  const columns = useMemo<DataTableColumn<ExaminerQueueItemResponse>[]>(
    () => [
      {
        key: "attempt",
        header: text.attemptColumn,
        cell: (row) => (
          <p className="min-w-40 font-medium text-[var(--table-body-text)]">
            {formatAttemptNumber(text.attemptLabel, row)}
          </p>
        ),
        sortable: false,
      },
      {
        key: "progress",
        header: text.progressColumn,
        cell: (row) => (
          <span className="tabular-nums">
            {row.savedAnswerCount}/{row.eligibleAnswerCount} {text.progressLabel.toLocaleLowerCase()}
          </span>
        ),
        sortable: false,
      },
      {
        key: "status",
        header: text.filterLabel,
        cell: (row) => {
          const blockingText = getWorkspaceBlockingText(text, row.blockingReason);
          return (
            <div>
              <ExaminerWorkStatusBadge status={row.status} text={text} />
              {blockingText && (
                <p className="mt-1 max-w-56 text-xs font-medium text-[var(--cream-action)]">
                  {blockingText}
                </p>
              )}
            </div>
          );
        },
        sortable: false,
      },
      {
        key: "assignedAt",
        header: text.assignedColumn,
        cell: (row) => formatAssignedAt(row.assignedAt, text.locale),
        sortable: false,
      },
    ],
    [text],
  );

  return (
    <DataTable
      columns={columns}
      rows={items}
      getRowKey={(row) => `${row.sessionPublicId}:${row.attemptPublicId}`}
      isLoading={isLoading}
      emptyTitle={emptyTitle}
      rowActions={(row) => {
        const isZeroEligible = row.eligibleAnswerCount === 0;
        const isStarting = startingAttemptId === row.attemptPublicId;
        if (isZeroEligible) {
          return (
            <div className="flex items-center justify-end whitespace-nowrap">
              <span className="text-xs text-[var(--table-muted-text)]">{text.noEligibleWork}</span>
            </div>
          );
        }
        if (row.status === "PENDING") {
          return (
            <div className="flex items-center justify-end whitespace-nowrap">
              <Button
                variant="primary"
                size="sm"
                className="shrink-0 whitespace-nowrap"
                disabled={isStarting || isFetching}
                onClick={() => onStart(row)}
              >
                {isStarting ? text.startingWork : text.startMarking}
              </Button>
            </div>
          );
        }
        return (
          <div className="flex items-center justify-end whitespace-nowrap">
            <Button
              variant={row.status === "IN_PROGRESS" ? "primary" : "secondary"}
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => onOpen(row)}
            >
              {row.status === "IN_PROGRESS" ? text.continueMarking : text.viewWork}
            </Button>
          </div>
        );
      }}
      rowActionsHeader={text.actionsLabel}
      filters={filters}
      showSearch
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder={text.attemptSearchPlaceholder}
      searchAriaLabel={text.attemptSearchPlaceholder}
      clientSideFiltering={false}
      clientSideSorting={false}
      clientSidePagination={false}
      pagination={
        <ExaminerListFooter
          text={text}
          totalItems={totalItems}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      }
    />
  );
};

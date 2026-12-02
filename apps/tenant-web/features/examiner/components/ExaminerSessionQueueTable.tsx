"use client";

import { useMemo, type ReactElement } from "react";
import type { ExaminerSessionQueueItemResponse } from "@pte/api-client";
import { Button, DataTable, type DataTableColumn } from "@pte/ui";
import { getWorkspaceBlockingText } from "../utils/blockingReason";
import { formatAssignedAt } from "../utils/listParams";
import { getSessionWorkStatus } from "../utils/sessionWorkStatus";
import { ExaminerListFooter, type ExaminerListFooterProps } from "./ExaminerListFooter";
import { ExaminerWorkStatusBadge } from "./ExaminerWorkStatusBadge";

interface ExaminerSessionQueueTableProps extends ExaminerListFooterProps {
  items: ExaminerSessionQueueItemResponse[];
  isLoading: boolean;
  search: string;
  filters: ReactElement;
  onSearchChange: (value: string) => void;
  onOpen: (item: ExaminerSessionQueueItemResponse) => void;
}

export const ExaminerSessionQueueTable = ({
  items,
  text,
  isLoading,
  search,
  totalItems,
  currentPage,
  totalPages,
  filters,
  onSearchChange,
  onOpen,
  onPageChange,
}: ExaminerSessionQueueTableProps): ReactElement => {
  const columns = useMemo<DataTableColumn<ExaminerSessionQueueItemResponse>[]>(
    () => [
      {
        key: "session",
        header: text.sessionColumn,
        cell: (row) => (
          <p className="min-w-56 font-medium text-[var(--table-body-text)]">
            {row.sessionName ?? `${text.sessionLabel}: ${row.sessionPublicId}`}
          </p>
        ),
        sortable: false,
      },
      {
        key: "status",
        header: text.filterLabel,
        cell: (row) => {
          const status = getSessionWorkStatus(row);
          const blockingText = getWorkspaceBlockingText(text, row.blockingReason);
          const breakdown =
            status === "IN_PROGRESS"
              ? [
                  row.pendingAttemptCount > 0 &&
                    text.format("attemptsPendingCount", { count: row.pendingAttemptCount }),
                  row.inProgressAttemptCount > 0 &&
                    text.format("attemptsInProgressCount", { count: row.inProgressAttemptCount }),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "";
          return (
            <div>
              <ExaminerWorkStatusBadge status={status} text={text} />
              {breakdown && <p className="mt-1 text-xs text-[var(--table-muted-text)]">{breakdown}</p>}
              {blockingText && (
                <p className="mt-1 max-w-56 text-xs font-medium text-[var(--cream-action)]">{blockingText}</p>
              )}
            </div>
          );
        },
        sortable: false,
      },
      {
        key: "progress",
        header: text.progressColumn,
        cell: (row) => (
          <p className="tabular-nums">
            {text.format("attemptsCompleted", {
              completed: row.completedAttemptCount,
              total: row.attemptCount,
            })}
          </p>
        ),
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
      getRowKey={(row) => row.sessionPublicId}
      isLoading={isLoading}
      emptyTitle={text.emptySessionQueue}
      rowActions={(row) => (
        <div className="flex items-center justify-end whitespace-nowrap">
          <Button variant="primary" size="sm" className="shrink-0 whitespace-nowrap" onClick={() => onOpen(row)}>
            {text.openSessionDetails}
          </Button>
        </div>
      )}
      rowActionsHeader={text.actionsLabel}
      filters={filters}
      showSearch
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder={text.sessionSearchPlaceholder}
      searchAriaLabel={text.sessionSearchPlaceholder}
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

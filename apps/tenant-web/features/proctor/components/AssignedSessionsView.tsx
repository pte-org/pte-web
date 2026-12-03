"use client";

import { useCallback, useMemo, useState, type ReactElement } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { ProctorScope } from "@pte/api-client";
import { Button, DataTable, ErrorState, Select } from "@pte/ui";
import { useAssignedProctorSessions } from "../api";
import { useClientTimezone, useMidnightBoundaryRefresh } from "../hooks/useClientTimezone";
import { useAssignedSessionTable } from "../hooks/useAssignedSessionTable";
import { useProctorWorkspaceText } from "../hooks/useProctorWorkspaceText";
import { PROCTOR_QUERY_KEYS } from "../queryKeys";

const ASSIGNED_SESSIONS_FETCH_SIZE = 100;

const VALID_SCOPES: ProctorScope[] = ["ALL", "ACCESSIBLE", "UPCOMING", "TODAY"];

/** Session statuses the list can be narrowed to, in the order the status column ranks them. */
const STATUS_FILTERS = ["OPEN", "SCHEDULED", "CLOSED", "CANCELLED"] as const;
type StatusFilter = "ALL" | (typeof STATUS_FILTERS)[number];

/** The overview cards deep-link here with a scope; without one the whole list is shown. */
function parseScope(value: string | null): ProctorScope {
  if (value && VALID_SCOPES.includes(value as ProctorScope)) {
    return value as ProctorScope;
  }
  return "ALL";
}

export const AssignedSessionsView = (): ReactElement => {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const text = useProctorWorkspaceText();

  const { timezone, isResolved: isTimezoneResolved } = useClientTimezone();

  const scope = parseScope(searchParams.get("scope"));
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  // The whole list is loaded (the API's largest page) so a column sort orders every session, not one page of them.
  const listQuery = useAssignedProctorSessions({
    page: 0,
    size: ASSIGNED_SESSIONS_FETCH_SIZE,
    scope,
    timezone,
  });

  const dayEnd = listQuery.data?.dayEnd;
  const handleMidnight = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: PROCTOR_QUERY_KEYS.all });
  }, [queryClient]);

  useMidnightBoundaryRefresh({
    dayEnd,
    timezone,
    onMidnight: handleMidnight,
  });

  const loadedSessions = listQuery.data?.data;
  const sessions = useMemo(() => {
    const all = loadedSessions ?? [];
    return statusFilter === "ALL" ? all : all.filter((session) => session.status === statusFilter);
  }, [loadedSessions, statusFilter]);

  const { columns, renderRowActions, getStatusLabel } = useAssignedSessionTable();
  const statusOptions = useMemo(
    () => [
      { value: "ALL", label: text.filterAllStatuses },
      ...STATUS_FILTERS.map((status) => ({ value: status, label: getStatusLabel(status) })),
    ],
    [getStatusLabel, text.filterAllStatuses],
  );

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      {listQuery.isError ? (
        <ErrorState
          title={text.error}
          action={
            <Button variant="secondary" size="sm" onClick={() => void listQuery.refetch()}>
              {text.retry}
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          rows={sessions}
          getRowKey={(row) => row.assignmentPublicId || row.examSessionPublicId || ""}
          isLoading={listQuery.isLoading || (scope === "TODAY" && !isTimezoneResolved)}
          emptyTitle={scope === "ALL" && statusFilter === "ALL" ? text.empty : text.emptyInScope}
          rowActions={renderRowActions}
          clientSideFiltering={false}
          showSearch={false}
          filters={
            <Select
              aria-label={text.filterStatusLabel}
              value={statusFilter}
              options={statusOptions}
              onChange={(event) => {
                const value = event.target.value;
                setStatusFilter(STATUS_FILTERS.find((entry) => entry === value) ?? "ALL");
              }}
            />
          }
        />
      )}
    </div>
  );
};

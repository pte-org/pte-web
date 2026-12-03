"use client";

import { useCallback, useMemo, type ReactElement } from "react";
import Link from "next/link";
import type { AssignedProctorSessionResponse } from "@pte/api-client";
import {
  Button,
  DataTable,
  ErrorState,
  StatusBadge,
  type DataTableColumn,
} from "@pte/ui";
import { useAssignedProctorSessions } from "../api";
import { useClientTimezone } from "../hooks/useClientTimezone";
import { useProctorWorkspaceText } from "../hooks/useProctorWorkspaceText";

const ASSIGNED_SESSIONS_FETCH_SIZE = 100;

interface AssignedSessionPickerProps {
  mode: "attendance" | "incidents";
}

/** Sort order of the status column: what the proctor can act on first. */
const SESSION_STATUS_RANK: Record<string, number> = {
  OPEN: 0,
  SCHEDULED: 1,
  CLOSED: 2,
  CANCELLED: 3,
};

function getStatusBadgeVariant(status: string): "success" | "info" | "neutral" | "danger" {
  switch (status) {
    case "OPEN":
      return "success";
    case "SCHEDULED":
      return "info";
    case "CANCELLED":
      return "danger";
    case "CLOSED":
    default:
      return "neutral";
  }
}

export function AssignedSessionPicker({
  mode,
}: AssignedSessionPickerProps): ReactElement {
  const text = useProctorWorkspaceText();
  const { timezone, isResolved } = useClientTimezone();

  const { data, isLoading, isError, refetch } = useAssignedProctorSessions({
    scope: "ALL",
    timezone: isResolved ? timezone : undefined,
    page: 0,
    size: ASSIGNED_SESSIONS_FETCH_SIZE, // the whole list, so a column sort orders every session
  });

  const sessions = data?.data ?? [];

  const getStatusLabel = useCallback(
    (status: string): string => {
      switch (status) {
        case "OPEN":
          return text.statusOpen;
        case "SCHEDULED":
          return text.statusScheduled;
        case "CLOSED":
          return text.statusClosed;
        case "CANCELLED":
          return text.statusCancelled;
        default:
          return status;
      }
    },
    [text],
  );

  const getTargetUrl = useCallback(
    (sessionPublicId: string): string => {
      return mode === "attendance"
        ? `/proctor/attendance/${sessionPublicId}`
        : `/proctor/incidents/${sessionPublicId}`;
    },
    [mode],
  );

  const getActionLabel = useCallback(
    (): string => (mode === "attendance" ? text.actionRecordAttendance : text.actionViewIncidents),
    [mode, text],
  );

  const formatDateTime = useCallback(
    (iso: string): string => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      return new Intl.DateTimeFormat(text.locale === "vi" ? "vi-VN" : "en-US", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(date);
    },
    [text.locale],
  );

  const columns: DataTableColumn<AssignedProctorSessionResponse>[] = useMemo(
    () => [
      {
        key: "name",
        sortAccessor: (row) => row.name,
        header: text.tableColName,
        cell: (row) => {
          const sessionId = row.sessionPublicId ?? row.examSessionPublicId ?? "";
          return (
            <div>
              <div className="font-medium text-[var(--ink-primary)]">{row.name}</div>
              <div className="font-mono text-xs text-[var(--ink-muted)]">
                #{sessionId ? sessionId.slice(0, 8).toUpperCase() : "—"}
              </div>
            </div>
          );
        },
      },
      {
        key: "status",
        sortAccessor: (row) => SESSION_STATUS_RANK[row.status] ?? Number.MAX_SAFE_INTEGER,
        header: text.tableColStatus,
        cell: (row) => (
          <StatusBadge
            label={getStatusLabel(row.status)}
            variant={getStatusBadgeVariant(row.status)}
          />
        ),
      },
      {
        key: "opensAt",
        sortAccessor: (row) => new Date(row.opensAt),
        header: text.tableColOpensAt,
        cell: (row) => (
          <span className="text-xs text-[var(--ink-secondary)]">{formatDateTime(row.opensAt)}</span>
        ),
      },
      {
        key: "closesAt",
        sortAccessor: (row) => new Date(row.closesAt),
        header: text.tableColClosesAt,
        cell: (row) => (
          <span className="text-xs text-[var(--ink-secondary)]">{formatDateTime(row.closesAt)}</span>
        ),
      },
    ],
    [formatDateTime, getStatusLabel, text],
  );

  const renderRowActions = useCallback(
    (row: AssignedProctorSessionResponse) => {
      const sessionId = row.sessionPublicId ?? row.examSessionPublicId ?? "";
      return (
        <div className="flex justify-end">
          <Link href={getTargetUrl(sessionId)}>
            <Button variant="primary" size="sm">
              {getActionLabel()}
            </Button>
          </Link>
        </div>
      );
    },
    [getActionLabel, getTargetUrl],
  );

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">

      {isError ? (
        <ErrorState
          title={text.error}
          action={
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              {text.retry}
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          rows={sessions}
          getRowKey={(row) => row.assignmentPublicId || row.sessionPublicId || row.examSessionPublicId || ""}
          isLoading={isLoading}
          emptyTitle={text.empty}
          rowActions={renderRowActions}
          clientSideFiltering={false}
          showSearch={false}
        />
      )}
    </div>
  );
}

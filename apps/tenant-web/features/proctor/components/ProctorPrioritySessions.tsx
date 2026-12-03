"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import type { AssignedProctorSessionResponse, ProctorWorkspaceSessionResponse } from "@pte/api-client";
import { Button, DashboardPanel, StatusBadge } from "@pte/ui";
import { useProctorWorkspaceText } from "../hooks/useProctorWorkspaceText";

type ProctorOverviewSession = ProctorWorkspaceSessionResponse | AssignedProctorSessionResponse;

interface ProctorSessionPanelState<T extends ProctorOverviewSession> {
  sessions: T[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

interface ProctorPrioritySessionsProps {
  /** Sessions needing attention now or next; only those no longer waiting to open are listed. */
  priority: ProctorSessionPanelState<ProctorWorkspaceSessionResponse>;
  today: ProctorSessionPanelState<AssignedProctorSessionResponse>;
  timezone?: string;
}

const PRIORITY_SESSION_LIMIT = 5;

/** Reasons the status badge or opening time already tells, so repeating them under the row adds nothing. */
const SELF_EXPLANATORY_REASONS = ["WINDOW_NOT_OPENED", "SESSION_CLOSED"];

interface ProctorPrioritySessionRowProps {
  session: ProctorOverviewSession;
  timezone?: string;
}

const ProctorPrioritySessionRow = ({
  session,
  timezone,
}: ProctorPrioritySessionRowProps): ReactElement => {
  const text = useProctorWorkspaceText();
  const router = useRouter();
  const dateTime = new Intl.DateTimeFormat(text.locale === "vi" ? "vi-VN" : "en-US", {
    timeZone: timezone,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const blockingLabel = (session: ProctorOverviewSession): string => {
    switch (session.monitoringBlockingReason) {
      case "WINDOW_CLOSED":
        return text.monitoringWindowClosed;
      default:
        return text.monitoringUnavailable;
    }
  };
  const sessionId = session.examSessionPublicId;
  const scheduled = session.status === "SCHEDULED";
  const statusLabel =
    session.status === "OPEN"
      ? text.statusOpen
      : scheduled
        ? text.statusScheduled
        : session.status === "CANCELLED"
          ? text.statusCancelled
          : text.statusClosed;
  return (
    <div
      key={session.assignmentPublicId || sessionId}
      className="flex flex-col gap-4 py-5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="break-words text-sm font-semibold text-[var(--ink-primary)]">
            {session.name}
          </span>
          <StatusBadge
            label={statusLabel}
            variant={
              session.status === "OPEN"
                ? "success"
                : scheduled
                  ? "info"
                  : session.status === "CANCELLED"
                    ? "danger"
                    : "neutral"
            }
          />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)]">
          <span>
            {text.tableColOpensAt}: {dateTime.format(new Date(session.opensAt))}
          </span>
          <span>
            {text.tableColClosesAt}: {dateTime.format(new Date(session.closesAt))}
          </span>
        </div>
        {!session.canMonitor && !SELF_EXPLANATORY_REASONS.includes(session.monitoringBlockingReason ?? "") && (
          <p className="text-xs text-[var(--ink-secondary)]">{blockingLabel(session)}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant={session.canMonitor ? "primary" : "secondary"}
          size="sm"
          onClick={() => router.push(`/proctor/attendance/${sessionId}`)}
        >
          {text.openSession}
        </Button>
      </div>
    </div>
  );
};

export const ProctorPrioritySessions = ({
  priority,
  today,
  timezone,
}: ProctorPrioritySessionsProps): ReactElement => {
  const text = useProctorWorkspaceText();
  const groups = [
    {
      title: text.runningTitle,
      state: priority,
      sessions: priority.sessions
        .slice(0, PRIORITY_SESSION_LIMIT)
        .filter((session) => session.monitoringBlockingReason !== "WINDOW_NOT_OPENED"),
      empty: text.runningEmpty,
      error: text.overviewError,
    },
    {
      title: text.todayTitle,
      state: today,
      sessions: today.sessions,
      empty: text.todayEmpty,
      error: text.error,
    },
  ];

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <DashboardPanel
          key={group.title}
          title={group.title}
          status={
            group.state.isLoading
              ? "loading"
              : group.state.isError
                ? "error"
                : group.sessions.length === 0
                  ? "empty"
                  : "content"
          }
          loadingLabel={text.loading}
          error={{ title: group.error, retryLabel: text.retry, onRetry: group.state.onRetry }}
          empty={{ title: group.empty }}
        >
          <div className="divide-y divide-[var(--divider)]">
            {group.sessions.map((session) => (
              <ProctorPrioritySessionRow
                key={session.assignmentPublicId || session.examSessionPublicId}
                session={session}
                timezone={timezone}
              />
            ))}
          </div>
        </DashboardPanel>
      ))}
    </div>
  );
};

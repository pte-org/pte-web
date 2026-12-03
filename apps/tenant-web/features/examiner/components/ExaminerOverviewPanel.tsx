"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import type { ExaminerQueueItemResponse, ExaminerQueueResponse } from "@pte/api-client";
import { Button, DashboardPanel } from "@pte/ui";
import { useExaminerWorkspaceText } from "../hooks/useExaminerWorkspaceText";
import { formatAttemptTitle } from "../utils/attemptLabels";
import { getWorkspaceBlockingText } from "../utils/blockingReason";
import { ExaminerWorkStatusBadge } from "./ExaminerWorkStatusBadge";

const ExaminerOverviewRow = ({ item }: { item: ExaminerQueueItemResponse }): ReactElement => {
  const text = useExaminerWorkspaceText();
  const router = useRouter();
  const blockingLabel = getWorkspaceBlockingText(text, item.blockingReason);

  return (
    <div className="flex flex-col gap-3 py-5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="break-words text-sm font-semibold text-[var(--ink-primary)]">
            {formatAttemptTitle(text.attemptLabel, item)}
          </span>
          <ExaminerWorkStatusBadge status={item.status} text={text} />
        </div>
        <p className="text-xs text-[var(--ink-muted)]">
          {text.progressLabel}: {item.savedAnswerCount}/{item.eligibleAnswerCount}
        </p>
        {blockingLabel && <p className="text-xs text-[var(--ink-secondary)]">{blockingLabel}</p>}
      </div>
      {item.eligibleAnswerCount === 0 ? (
        <span className="shrink-0 text-xs text-[var(--ink-muted)]">{text.noEligibleWork}</span>
      ) : (
        <Button
          className="shrink-0"
          variant={item.status === "IN_PROGRESS" ? "primary" : "secondary"}
          size="sm"
          onClick={() => router.push(`/examiner/work/${item.sessionPublicId}/${item.attemptPublicId}`)}
        >
          {item.status === "IN_PROGRESS" ? text.continueMarking : text.startMarking}
        </Button>
      )}
    </div>
  );
};

interface ExaminerOverviewPanelProps {
  title: string;
  empty: string;
  query: {
    data?: ExaminerQueueResponse;
    isLoading: boolean;
    isError: boolean;
    refetch: () => unknown;
  };
}

/** One short list of the examiner's attempts in a single marking state; the full list lives in the queue. */
export const ExaminerOverviewPanel = ({ title, empty, query }: ExaminerOverviewPanelProps): ReactElement => {
  const text = useExaminerWorkspaceText();
  const items = query.data?.items ?? [];

  return (
    <DashboardPanel
      title={title}
      status={query.isLoading ? "loading" : query.isError ? "error" : items.length === 0 ? "empty" : "content"}
      loadingLabel={text.loadingQueue}
      error={{ title: text.queueError, retryLabel: text.retry, onRetry: () => void query.refetch() }}
      empty={{ title: empty }}
    >
      <div className="divide-y divide-[var(--divider)]">
        {items.map((item) => (
          <ExaminerOverviewRow key={`${item.sessionPublicId}:${item.attemptPublicId}`} item={item} />
        ))}
      </div>
    </DashboardPanel>
  );
};

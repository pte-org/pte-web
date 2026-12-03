"use client";

import { useCallback, useState, type ReactElement } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ExaminerQueueItemResponse } from "@pte/api-client";
import { Button, ErrorState, useDashboardBreadcrumbLabel, useLocale } from "@pte/ui";
import { useExaminerQueue } from "./api";
import {
  buildExaminerAttemptHref,
  buildExaminerSessionHref,
  examinerQueueBackHref,
  type ExaminerListState,
} from "./constants";
import { useClampedPage, useExaminerListState } from "./hooks/useExaminerListState";
import { useExaminerWorkspaceText } from "./hooks/useExaminerWorkspaceText";
import { ExaminerQueueFilters } from "./components/ExaminerQueueFilters";
import { ExaminerQueueTable } from "./components/ExaminerQueueTable";

export const ExaminerSessionView = ({ sessionPublicId }: { sessionPublicId: string }): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const text = useExaminerWorkspaceText();
  const pathname = usePathname();
  const { t } = useLocale();
  const queueQuery = searchParams?.get("from") ?? "";
  const sessionHref = useCallback(
    (state: ExaminerListState) => buildExaminerSessionHref(sessionPublicId, queueQuery, state),
    [queueQuery, sessionPublicId],
  );
  const { state, request, update } = useExaminerListState(sessionHref);
  const queue = useExaminerQueue({ ...request, sessionPublicId });
  // Asked for separately so the session name survives filters that match no attempt.
  const anyAttempt = useExaminerQueue({ status: "ALL", sessionPublicId, page: 0, size: 1 });
  const sessionName = anyAttempt.data?.items[0]?.sessionName;
  // The breadcrumb names the session and leads back to the queue as it was left, so the page needs no title of its own.
  useDashboardBreadcrumbLabel(
    pathname ?? "",
    sessionName
      ? text.format("sessionBreadcrumb", { name: sessionName })
      : t("common.breadcrumbDetails", "Details"),
    undefined,
    queueQuery ? examinerQueueBackHref(queueQuery) : undefined,
  );
  useClampedPage(queue.data, state.page, update);
  const [startingAttemptId, setStartingAttemptId] = useState<string | null>(null);

  const openAttempt = (item: ExaminerQueueItemResponse): void => {
    router.push(buildExaminerAttemptHref(sessionPublicId, item.attemptPublicId, sessionHref(state)));
  };

  const startAttempt = async (item: ExaminerQueueItemResponse): Promise<void> => {
    try {
      setStartingAttemptId(item.attemptPublicId);
      const { startExaminerWork } = await import("@pte/api-client");
      const { apiClient } = await import("@/lib/apiClient");
      await startExaminerWork(apiClient, item.sessionPublicId, item.attemptPublicId, {
        requestPublicId: crypto.randomUUID(),
        expectedWorkVersion: 0,
      });
    } catch {
      // Opening the work item still lets the Examiner retry or reconcile the start command.
    } finally {
      setStartingAttemptId(null);
      openAttempt(item);
    }
  };

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      {queue.isError ? (
        <ErrorState
          title={text.queueError}
          action={
            <Button type="button" variant="secondary" size="sm" onClick={() => void queue.refetch()}>
              {text.retry}
            </Button>
          }
        />
      ) : (
        <ExaminerQueueTable
          items={queue.data?.items ?? []}
          text={text}
          isLoading={queue.isLoading}
          isFetching={queue.isFetching}
          emptyTitle={text.emptyQueue}
          search={state.search}
          totalItems={queue.data?.totalItems ?? 0}
          currentPage={queue.data?.page ?? state.page}
          totalPages={Math.max(queue.data?.totalPages ?? 1, 1)}
          startingAttemptId={startingAttemptId}
          filters={
            <ExaminerQueueFilters state={state} allStatusLabel={text.statusAll} text={text} onChange={update} />
          }
          onSearchChange={(search) => update({ search })}
          onStart={(item) => void startAttempt(item)}
          onOpen={openAttempt}
          onPageChange={(page) => update({ page })}
        />
      )}
    </div>
  );
};

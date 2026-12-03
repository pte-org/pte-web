"use client";

import type { ReactElement } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ExaminerSessionQueueItemResponse } from "@pte/api-client";
import { Button, ErrorState } from "@pte/ui";
import { useExaminerSessionQueue } from "./api";
import { buildExaminerQueueHref, buildExaminerSessionHref, type ExaminerListState } from "./constants";
import { useClampedPage, useExaminerListState } from "./hooks/useExaminerListState";
import { useExaminerWorkspaceText } from "./hooks/useExaminerWorkspaceText";
import { ExaminerQueueFilters } from "./components/ExaminerQueueFilters";
import { ExaminerSessionQueueTable } from "./components/ExaminerSessionQueueTable";

function queueHref(state: ExaminerListState): string {
  return buildExaminerQueueHref(
    state.status,
    state.page,
    state.search,
    state.sort,
    state.fromDate,
    state.toDate,
  );
}

/** The work queue with one row per exam session; a row opens that session's attempts. */
export const ExaminerQueueView = (): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const text = useExaminerWorkspaceText();
  const { state, request, update } = useExaminerListState(queueHref);
  const queue = useExaminerSessionQueue(request);
  useClampedPage(queue.data, state.page, update);

  const openSession = (item: ExaminerSessionQueueItemResponse): void => {
    router.push(
      buildExaminerSessionHref(item.sessionPublicId, searchParams?.toString() ?? "", {
        ...state,
        page: 0,
        search: "",
      }),
    );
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
        <ExaminerSessionQueueTable
          items={queue.data?.items ?? []}
          text={text}
          isLoading={queue.isLoading}
          search={state.search}
          totalItems={queue.data?.totalItems ?? 0}
          currentPage={queue.data?.page ?? state.page}
          totalPages={Math.max(queue.data?.totalPages ?? 1, 1)}
          filters={
            <ExaminerQueueFilters
              state={state}
              allStatusLabel={text.sessionStatusAll}
              text={text}
              onChange={update}
            />
          }
          onSearchChange={(search) => update({ search })}
          onOpen={openSession}
          onPageChange={(page) => update({ page })}
        />
      )}
    </div>
  );
};

import type { QuestionGenerationBatchResponse } from "@pte/api-client";
import { TERMINAL_BATCH_STATUSES } from "../constants";
import { jobChipStatus } from "./jobChip";

/**
 * The batch as the person sees it. The server often finishes a job long before its replay has played, so each job
 * whose replay was started and is not done still counts as running: its questions are not yet counted as saved,
 * failed or cancelled, and a batch the server already closed still shows as running. Every other job counts as the
 * server says.
 */
export function batchAsWatched(
  batch: QuestionGenerationBatchResponse,
  replaying: ReadonlySet<string>,
): QuestionGenerationBatchResponse {
  const held = batch.children.filter(
    (job) => replaying.has(job.jobPublicId) && jobChipStatus(job.status, true) !== job.status,
  );
  if (held.length === 0) return batch;
  let { succeededCount, failedCount, cancelledCount, openCount } = batch;
  for (const job of held) {
    const cancelled =
      job.status === "CANCELLED" ? Math.max(0, job.requestedCount - job.succeededCount - job.failedCount) : 0;
    succeededCount -= job.succeededCount;
    failedCount -= job.failedCount;
    cancelledCount = Math.max(0, cancelledCount - cancelled);
    openCount += job.succeededCount + job.failedCount + cancelled;
  }
  return {
    ...batch,
    status: TERMINAL_BATCH_STATUSES.includes(batch.status) ? "RUNNING" : batch.status,
    succeededCount,
    failedCount,
    cancelledCount,
    openCount,
    children: batch.children.map((job) =>
      held.includes(job) ? { ...job, status: "RUNNING", succeededCount: 0, failedCount: 0 } : job,
    ),
  };
}

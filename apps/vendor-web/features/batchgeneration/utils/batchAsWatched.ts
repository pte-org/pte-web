import type {
  QuestionGenerationBatchChildResponse,
  QuestionGenerationBatchResponse,
  QuestionGenerationJobStatus,
} from "@pte/api-client";
import { TERMINAL_BATCH_STATUSES } from "../constants";
import { jobChipStatus } from "./jobChip";

/**
 * The batch as the person sees it. The server often finishes a job long before its replay has played, so each job the
 * page replays and has not played to the end still counts as not finished: its questions are not yet counted as saved,
 * failed or cancelled, and a batch the server already closed still shows as running. Such a job reads as running while
 * its replay holds one of the page's lanes (`lanes`; every replayed job when left out), and as waiting for its turn
 * otherwise, so the lanes on screen never outnumber those the batch runs. Every other job counts as the server says.
 */
export function batchAsWatched(
  batch: QuestionGenerationBatchResponse,
  replaying: ReadonlySet<string>,
  lanes: ReadonlySet<string> = replaying,
): QuestionGenerationBatchResponse {
  const held = batch.children.filter(
    (job) => replaying.has(job.jobPublicId) && jobChipStatus(job.status, true) !== job.status,
  );
  const waiting = batch.children.filter(
    (job) => replaying.has(job.jobPublicId) && !lanes.has(job.jobPublicId) && !held.includes(job),
  );
  if (held.length === 0 && waiting.length === 0) return batch;
  let { succeededCount, failedCount, cancelledCount, openCount } = batch;
  for (const job of held) {
    const cancelled =
      job.status === "CANCELLED" ? Math.max(0, job.requestedCount - job.succeededCount - job.failedCount) : 0;
    succeededCount -= job.succeededCount;
    failedCount -= job.failedCount;
    cancelledCount = Math.max(0, cancelledCount - cancelled);
    openCount += job.succeededCount + job.failedCount + cancelled;
  }
  const statusOf = (job: QuestionGenerationBatchChildResponse): QuestionGenerationJobStatus =>
    lanes.has(job.jobPublicId) ? "RUNNING" : "PENDING";
  return {
    ...batch,
    status: held.length > 0 && TERMINAL_BATCH_STATUSES.includes(batch.status) ? "RUNNING" : batch.status,
    succeededCount,
    failedCount,
    cancelledCount,
    openCount,
    children: batch.children.map((job) => {
      if (held.includes(job)) return { ...job, status: statusOf(job), succeededCount: 0, failedCount: 0 };
      return waiting.includes(job) ? { ...job, status: "PENDING" } : job;
    }),
  };
}

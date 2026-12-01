import type {
  QuestionGenerationBatchChildResponse,
  QuestionGenerationBatchResponse,
  QuestionGenerationJobStatus,
} from "@pte/api-client";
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
  const waiting = lanesTaken(held, batch.children, replaying);
  return {
    ...batch,
    status: TERMINAL_BATCH_STATUSES.includes(batch.status) ? "RUNNING" : batch.status,
    succeededCount,
    failedCount,
    cancelledCount,
    openCount,
    children: batch.children.map((job) => {
      if (held.includes(job)) return { ...job, status: "RUNNING", succeededCount: 0, failedCount: 0 };
      return waiting.has(job.jobPublicId) ? { ...job, status: "PENDING" } : job;
    }),
  };
}

const SERVER_RUNNING: readonly QuestionGenerationJobStatus[] = ["QUEUED", "RUNNING", "CANCELLING", "PAUSING"];
const time = (iso: string | null): number => (iso === null ? Number.POSITIVE_INFINITY : Date.parse(iso));

/**
 * The jobs that took the lane of a job still held as running. The server starts a job when another ends, so a job it
 * started after a held job finished runs in that job's lane; while the held job keeps its lane on screen, that job
 * reads as waiting for its turn, and the lanes never outnumber those the server runs. Each held job hands over one
 * lane, to the job that started first after it ended; a job not started yet counts as started now.
 */
function lanesTaken(
  held: readonly QuestionGenerationBatchChildResponse[],
  jobs: readonly QuestionGenerationBatchChildResponse[],
  replaying: ReadonlySet<string>,
): Set<string> {
  const candidates = jobs
    .filter((job) => SERVER_RUNNING.includes(job.status) && !replaying.has(job.jobPublicId))
    .sort((left, right) => time(left.startedAt) - time(right.startedAt) || left.batchSeq - right.batchSeq);
  const taken = new Set<string>();
  const ended = held
    .map((job) => time(job.finishedAt))
    .filter(Number.isFinite)
    .sort((left, right) => left - right);
  for (const finishedAt of ended) {
    const next = candidates.find((job) => !taken.has(job.jobPublicId) && time(job.startedAt) >= finishedAt);
    if (next) taken.add(next.jobPublicId);
  }
  return taken;
}

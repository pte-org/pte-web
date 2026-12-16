import type {
  QuestionGenerationBatchResponse,
  QuestionGenerationBatchStatus,
  QuestionGenerationJobResponse,
} from "@pte/api-client";
import { batchAsWatched } from "../../batchgeneration/utils/batchAsWatched";
import { ACTIVE_JOB_STATUSES } from "../liveConstants";

export const OPEN_BATCH_STATUSES: readonly QuestionGenerationBatchStatus[] = [
  "QUEUED",
  "RUNNING",
  "CANCELLING",
  "PAUSING",
  "PAUSED",
];
const PAUSED_BATCH_STATUSES: readonly QuestionGenerationBatchStatus[] = ["PAUSING", "PAUSED"];

/** What the sidebar shows under the question bank: what runs, where it leads and how far the AI got. */
export interface GenerationActivity {
  kind: "batch" | "job";
  /** The job's task type; a batch mixes several, so it has none. */
  taskType: string | null;
  href: string;
  done: number;
  total: number;
  /** A paused batch: shown still, not pulsing, and polled slowly. */
  paused: boolean;
}

interface ActivityHrefs {
  job: (jobId: string) => string;
  batch: (batchId: string) => string;
}

/** Where the batch page's replay stands in this browser, as it saved it: the jobs still being replayed. */
export interface BatchReplayView {
  replaying: ReadonlySet<string>;
  /** Paused on screen. */
  paused: boolean;
}

/**
 * An open batch wins over a single running job, since its children are hidden from the job list. The batch is read as
 * the batch page shows it: the server is often done long before the replay, so a batch still being replayed stays
 * here, counted as on screen, until its replay is over.
 */
export function pickGenerationActivity(
  jobs: readonly QuestionGenerationJobResponse[],
  serverBatch: QuestionGenerationBatchResponse | null,
  hrefs: ActivityHrefs,
  replay: BatchReplayView | null = null,
): GenerationActivity | null {
  const batch =
    serverBatch && replay && replay.replaying.size > 0 ? batchAsWatched(serverBatch, replay.replaying) : serverBatch;
  if (batch && OPEN_BATCH_STATUSES.includes(batch.status)) {
    return {
      kind: "batch",
      taskType: null,
      href: hrefs.batch(batch.publicId),
      done: batch.succeededCount + batch.failedCount,
      total: batch.totalRequested,
      paused: PAUSED_BATCH_STATUSES.includes(batch.status) || (replay?.paused ?? false),
    };
  }
  const job = jobs.find((candidate) => ACTIVE_JOB_STATUSES.includes(candidate.status));
  return job
    ? {
        kind: "job",
        taskType: job.taskType,
        href: hrefs.job(job.publicId),
        done: job.succeededCount + job.failedCount,
        total: job.requestedCount,
        paused: false,
      }
    : null;
}

import type { QuestionGenerationJobResponse, QuestionGenerationLiveEvent } from "@pte/api-client";
import { loadFixture, type TimedEvent } from "../runReplay";

/** What the server sends about one job of a batch: its stream and, now and then, its record. */
export interface ServerJob {
  jobId: string;
  events: TimedEvent[];
  records: TimedRecord[];
}

export interface TimedRecord {
  atMs: number;
  status: QuestionGenerationJobResponse["status"];
  stages: string[];
}

const GAP_MS = 100;

const indexed = (event: QuestionGenerationLiveEvent): event is Extract<QuestionGenerationLiveEvent, { index: number }> =>
  "index" in event && typeof event.index === "number";

/**
 * A job whose questions run one after another on the server, each written as in `fixture`, starting at `startMs`.
 * The job is reported running from the start and completed (every question saved) after its stream ends; set
 * `doneAtMs` to report it earlier, as a server far ahead of the replay does.
 */
export function sequentialJob(
  jobId: string,
  questions: number,
  { fixture = "fallback-begin-repeat", startMs = 0, doneAtMs }: { fixture?: string; startMs?: number; doneAtMs?: number } = {},
): ServerJob {
  const source = loadFixture(fixture).filter(({ event }) => indexed(event));
  const length = (source.at(-1)?.atMs ?? 0) + GAP_MS;
  const events: TimedEvent[] = [{ atMs: startMs, event: { type: "snapshot", items: [], finished: false } }];
  for (let index = 0; index < questions; index++) {
    for (const { atMs, event } of source) {
      events.push({ atMs: startMs + GAP_MS + index * length + atMs, event: { ...event, index } as QuestionGenerationLiveEvent });
    }
  }
  const endMs = startMs + GAP_MS + questions * length;
  events.push({ atMs: endMs, event: { type: "end", finished: true } });
  const indexes = Array.from({ length: questions }, (_, index) => index);
  return {
    jobId,
    events,
    records: [
      { atMs: startMs, status: "RUNNING", stages: indexes.map(() => "GENERATING") },
      { atMs: doneAtMs ?? endMs + GAP_MS, status: "COMPLETED", stages: indexes.map(() => "SAVED") },
    ],
  };
}

/** A job waiting for a lane on the server until `startMs`, then run like `sequentialJob`. */
export function waitingJob(jobId: string, questions: number, startMs: number): ServerJob {
  const job = sequentialJob(jobId, questions, { startMs });
  return { ...job, records: [{ atMs: 0, status: "QUEUED", stages: job.records[0]?.stages.map(() => "QUEUED") ?? [] }, ...job.records] };
}

/**
 * The recorded pause: the writer is cut off (the stream ends at 400 ms), the batch hands the job back to waiting, and
 * it runs again from 2 s on a fresh stream that finishes the question.
 */
export function pausedAndResumedJob(jobId: string): ServerJob {
  return {
    jobId,
    events: loadFixture("pause-midway-resume"),
    records: [
      { atMs: 0, status: "RUNNING", stages: ["GENERATING"] },
      { atMs: 500, status: "QUEUED", stages: ["QUEUED"] },
      { atMs: 1900, status: "RUNNING", stages: ["GENERATING"] },
      { atMs: 3000, status: "COMPLETED", stages: ["SAVED"] },
    ],
  };
}

/** The record the store reads, built from a timed record. */
export function recordOf(jobId: string, timed: TimedRecord): QuestionGenerationJobResponse {
  // The store reads publicId, status, saveQuestions and items[].index/stage; the other fields do not matter here.
  return {
    publicId: jobId,
    status: timed.status,
    saveQuestions: true,
    items: timed.stages.map((stage, index) => ({ index, stage })),
  } as unknown as QuestionGenerationJobResponse;
}

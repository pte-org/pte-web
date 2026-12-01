import type { QuestionGenerationJobStatus } from "@pte/api-client";
import { TERMINAL_JOB_STATUSES } from "../../questiongeneration/liveConstants";

/**
 * The jobs held as running ahead of the server: those opened while the server still ran them whose replay has not
 * played to the end. A job first opened after the server finished it is never held, so a job the list already showed
 * as finished never turns back to running when it is opened.
 */
export function replayingJobs(watchedLive: ReadonlySet<string>, played: ReadonlySet<string>): Set<string> {
  return new Set([...watchedLive].filter((jobId) => !played.has(jobId)));
}

/** Whether a job opened now joins the jobs watched while running: only when the server has not finished it. */
export function opensLive(status: QuestionGenerationJobStatus | undefined): boolean {
  return status !== undefined && !TERMINAL_JOB_STATUSES.includes(status);
}

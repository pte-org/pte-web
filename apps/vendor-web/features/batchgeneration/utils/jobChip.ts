import type { QuestionGenerationJobStatus } from "@pte/api-client";

const FINISHED: readonly QuestionGenerationJobStatus[] = ["COMPLETED", "FAILED", "CANCELLED"];

/**
 * The status a job's list row shows. The server often finishes a job long before the replay of its question has
 * played, so a job whose replay was started and is not done yet stays "running", whether it is on screen or was left
 * half way; every other job, and a job the server has not finished, shows what the server says.
 */
export function jobChipStatus(
  status: QuestionGenerationJobStatus,
  replaying: boolean,
): QuestionGenerationJobStatus {
  return replaying && FINISHED.includes(status) ? "RUNNING" : status;
}

import type { AttemptReviewItemResponse } from "@pte/api-client";

/**
 * Whether AI scoring has nothing left to do: every submission is listed and none of its AI answers is waiting,
 * being scored or failed. Attempts without AI answers count as done. False while the list is empty or loading.
 */
export function isAiScoringDone(attempts: readonly AttemptReviewItemResponse[] | undefined): boolean {
  if (!attempts || attempts.length === 0) return false;
  return attempts.every((row) => row.pendingCount + row.aiScoringCount + row.failedCount === 0);
}

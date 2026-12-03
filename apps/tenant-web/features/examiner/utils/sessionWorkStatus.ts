import type { ExaminerSessionQueueItemResponse } from "@pte/api-client";

/** A session is not started or completed only when all of its attempts are; any mix counts as being marked. */
export function getSessionWorkStatus(
  item: Pick<ExaminerSessionQueueItemResponse, "attemptCount" | "pendingAttemptCount" | "completedAttemptCount">,
): "PENDING" | "IN_PROGRESS" | "COMPLETED" {
  if (item.completedAttemptCount === item.attemptCount) return "COMPLETED";
  if (item.pendingAttemptCount === item.attemptCount) return "PENDING";
  return "IN_PROGRESS";
}

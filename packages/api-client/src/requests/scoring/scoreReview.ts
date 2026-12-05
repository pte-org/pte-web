import type { ApiClient } from "../../client/client";
import type { HostScoreReviewResponse } from "../../types/scoring";

export const SCORE_REVIEW_ENDPOINTS = {
  review: (sessionPublicId: string) => `/api/v1/scoring/sessions/${sessionPublicId}/review`,
  rescore: (sessionPublicId: string) => `/api/v1/sessions/${sessionPublicId}/score`,
} as const;

export function getHostScoreReview(
  client: ApiClient,
  sessionPublicId: string,
): Promise<HostScoreReviewResponse> {
  return client.request<HostScoreReviewResponse>(SCORE_REVIEW_ENDPOINTS.review(sessionPublicId));
}

/** Queues the exam's unscored, failed and stuck answers for AI scoring again. */
export function rescoreSession(client: ApiClient, sessionPublicId: string): Promise<void> {
  return client.request<void>(SCORE_REVIEW_ENDPOINTS.rescore(sessionPublicId), { method: "POST" });
}

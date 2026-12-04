"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { listAttemptReviews, type AttemptReviewItemResponse } from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { AI_SCORING_POLL_MS, ATTEMPT_REVIEWS_QUERY_KEY } from "../constants/attemptReviews";

/**
 * One row per attempt of a session, with its answers' scoring progress. Re-read while AI is marking; answers
 * waiting for an examiner or never scored do not count, or the page would ask forever.
 */
export function useAttemptReviews(
  sessionPublicId: string,
): UseQueryResult<AttemptReviewItemResponse[]> {
  return useQuery({
    queryKey: [...ATTEMPT_REVIEWS_QUERY_KEY, sessionPublicId],
    queryFn: () => listAttemptReviews(apiClient, sessionPublicId),
    enabled: sessionPublicId.length > 0,
    refetchInterval: (query) =>
      query.state.data?.some((attempt) => attempt.aiScoringCount > 0) ? AI_SCORING_POLL_MS : false,
  });
}

"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { AttemptReviewItemResponse } from "@pte/api-client";
import {
  ANSWERS_QUERY_KEY,
  HOST_SCORE_REVIEW_QUERY_KEY,
  REPORT_PUBLICATION_READINESS_QUERY_KEY,
} from "../constants";
import { ATTEMPT_REPORT_QUERY_KEY } from "../constants/attemptReviews";

/**
 * Re-reads what shows scores each time the submissions report another answer queued, scored or failed. The
 * publication check waits until AI is done, so it does not flicker on every answer. An open answer detail is
 * left alone: re-reading it would restart the audio being played.
 */
export const useRefreshOnScoringProgress = (
  sessionPublicId: string,
  attempts: AttemptReviewItemResponse[] | undefined,
): void => {
  const queryClient = useQueryClient();
  const progress = attempts
    ?.map((a) => `${a.attemptPublicId}:${a.scoredCount}:${a.failedCount}:${a.aiScoringCount}`)
    .join("|");
  const inFlight = attempts?.some((attempt) => attempt.aiScoringCount > 0) ?? false;
  const seen = useRef(progress);

  useEffect(() => {
    const previous = seen.current;
    seen.current = progress;
    if (previous === undefined || progress === undefined || previous === progress) return;

    const stale: (readonly string[])[] = [
      [...ANSWERS_QUERY_KEY, sessionPublicId],
      [...HOST_SCORE_REVIEW_QUERY_KEY, sessionPublicId],
      ATTEMPT_REPORT_QUERY_KEY,
    ];
    if (!inFlight) stale.push([...REPORT_PUBLICATION_READINESS_QUERY_KEY, sessionPublicId]);
    stale.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
  }, [progress, inFlight, sessionPublicId, queryClient]);
};

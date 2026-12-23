"use client";

import { getHostExamGrading, type ExamGradingStatusResponse } from "@pte/api-client";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { EXAM_GRADING_QUERY_KEY } from "../constants";

/** The grading stage of every exam with outstanding work, keyed by exam id. */
export function useExamGradingStatuses(): UseQueryResult<ReadonlyMap<string, ExamGradingStatusResponse>> {
  return useQuery({
    queryKey: EXAM_GRADING_QUERY_KEY,
    queryFn: () => getHostExamGrading(apiClient),
    select: (statuses) => new Map(statuses.map((status) => [status.sessionPublicId, status])),
  });
}

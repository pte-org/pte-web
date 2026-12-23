"use client";

import { getSessionExamAnswerKey, type ExamAnswerKeyResponse } from "@pte/api-client";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { EXAM_ANSWER_KEY_QUERY_KEY } from "../constants";

/** The key belongs to a frozen exam and never changes, so it is read once, when the host asks for it. */
export function useExamAnswerKey(
  sessionPublicId: string,
  enabled: boolean,
): UseQueryResult<ExamAnswerKeyResponse> {
  return useQuery({
    queryKey: [...EXAM_ANSWER_KEY_QUERY_KEY, sessionPublicId],
    queryFn: () => getSessionExamAnswerKey(apiClient, sessionPublicId),
    enabled: enabled && sessionPublicId.length > 0,
    staleTime: Infinity,
  });
}

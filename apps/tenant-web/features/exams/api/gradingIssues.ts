"use client";

import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import {
  getHostGradingIssues,
  resolveExaminerIssue,
  type ExaminerGradingIssueResponse,
  type HostGradingIssueResponse,
} from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";

export const HOST_GRADING_ISSUES_QUERY_KEY = ["host", "grading-issues"] as const;

/** Every grading issue of the exam, oldest first, whatever its status. */
export function useHostGradingIssues(sessionPublicId: string): UseQueryResult<HostGradingIssueResponse[]> {
  return useQuery({
    queryKey: [...HOST_GRADING_ISSUES_QUERY_KEY, sessionPublicId],
    queryFn: () => getHostGradingIssues(apiClient, sessionPublicId),
    enabled: Boolean(sessionPublicId),
  });
}

/** The host resolves an open issue with guidance for the examiner, then the list refreshes. */
export function useResolveGradingIssue(
  sessionPublicId: string,
): UseMutationResult<ExaminerGradingIssueResponse, unknown, { issuePublicId: string; resolution: string }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ issuePublicId, resolution }) =>
      resolveExaminerIssue(apiClient, issuePublicId, { requestPublicId: crypto.randomUUID(), resolution }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...HOST_GRADING_ISSUES_QUERY_KEY, sessionPublicId] });
    },
  });
}

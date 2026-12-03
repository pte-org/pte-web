"use client";

import {
  createApplicationQuestion,
  deleteApplicationQuestion,
  listApplicationQuestions,
  moveApplicationQuestion,
  updateApplicationQuestion,
  type ApplicationQuestion,
  type ApplicationQuestionDirection,
  type ApplicationQuestionRequest,
} from "@pte/api-client";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

export const APPLICATION_QUESTIONS_QUERY_KEY = ["admin", "application-questions"] as const;

export function useApplicationQuestions(): UseQueryResult<ApplicationQuestion[]> {
  return useQuery({
    queryKey: APPLICATION_QUESTIONS_QUERY_KEY,
    queryFn: () => listApplicationQuestions(apiClient),
  });
}

interface SaveQuestionInput {
  /** Present when editing an existing question; absent when creating one. */
  publicId?: string;
  payload: ApplicationQuestionRequest;
}

export function useSaveApplicationQuestion(): UseMutationResult<ApplicationQuestion, unknown, SaveQuestionInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ publicId, payload }: SaveQuestionInput) =>
      publicId ? updateApplicationQuestion(apiClient, publicId, payload) : createApplicationQuestion(apiClient, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: APPLICATION_QUESTIONS_QUERY_KEY }),
  });
}

interface MoveQuestionInput {
  publicId: string;
  direction: ApplicationQuestionDirection;
}

export function useMoveApplicationQuestion(): UseMutationResult<ApplicationQuestion[], unknown, MoveQuestionInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ publicId, direction }: MoveQuestionInput) => moveApplicationQuestion(apiClient, publicId, direction),
    // The server answers with the whole list in its new order, so there is nothing to refetch.
    onSuccess: (questions) => queryClient.setQueryData(APPLICATION_QUESTIONS_QUERY_KEY, questions),
  });
}

export function useDeleteApplicationQuestion(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (publicId: string) => deleteApplicationQuestion(apiClient, publicId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: APPLICATION_QUESTIONS_QUERY_KEY }),
  });
}

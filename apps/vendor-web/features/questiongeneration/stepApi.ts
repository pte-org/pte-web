import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import {
  continueQuestionGenerationJob,
  setQuestionGenerationJobStepByStep,
  type QuestionGenerationHoldStage,
  type QuestionGenerationJobResponse,
} from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { GENERATION_JOBS_QUERY_KEY } from "./constants";

/** Turns "stop after each step" on or off on the server for the job (its batch, for a batch child). */
export function useSetJobStepByStep(
  jobId: string,
): UseMutationResult<QuestionGenerationJobResponse, Error, boolean> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (on: boolean) => setQuestionGenerationJobStepByStep(apiClient, jobId, on),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [GENERATION_JOBS_QUERY_KEY] }),
  });
}

/** Continue on the server for a question waiting after a step. */
export function useContinueJob(
  jobId: string,
): UseMutationResult<QuestionGenerationJobResponse, Error, { index: number; stage: QuestionGenerationHoldStage }> {
  return useMutation({
    mutationFn: ({ index, stage }) => continueQuestionGenerationJob(apiClient, jobId, index, stage),
  });
}

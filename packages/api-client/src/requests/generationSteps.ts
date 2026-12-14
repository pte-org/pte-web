import { type ApiClient } from "../client/client";
import type { QuestionGenerationHoldStage, QuestionGenerationJobResponse } from "../types/generation";

const JOBS = "/api/v1/question-generation/jobs";
const BATCHES = "/api/v1/question-generation/batches";

export const QUESTION_GENERATION_STEP_ENDPOINTS = {
  jobStepByStep: (id: string) => `${JOBS}/${encodeURIComponent(id)}/step-by-step`,
  batchStepByStep: (id: string) => `${BATCHES}/${encodeURIComponent(id)}/step-by-step`,
  jobContinue: (id: string) => `${JOBS}/${encodeURIComponent(id)}/continue`,
} as const;

/**
 * Turns "stop after each step" on or off on the server for a job; for a batch child it is the whole batch's setting.
 * Off lets a job waiting at a step go on.
 */
export function setQuestionGenerationJobStepByStep(
  client: ApiClient,
  id: string,
  on: boolean,
): Promise<QuestionGenerationJobResponse> {
  return client.request<QuestionGenerationJobResponse>(QUESTION_GENERATION_STEP_ENDPOINTS.jobStepByStep(id), {
    method: "PUT",
    body: { on },
  });
}

/** Turns "stop after each step" on or off for every child of a batch. */
export function setQuestionGenerationBatchStepByStep(client: ApiClient, id: string, on: boolean): Promise<void> {
  return client.request<void>(QUESTION_GENERATION_STEP_ENDPOINTS.batchStepByStep(id), { method: "PUT", body: { on } });
}

/** Continue for question `index` after `stage`: it goes on now, or when the job gets there. */
export function continueQuestionGenerationJob(
  client: ApiClient,
  id: string,
  index: number,
  stage: QuestionGenerationHoldStage,
): Promise<QuestionGenerationJobResponse> {
  return client.request<QuestionGenerationJobResponse>(QUESTION_GENERATION_STEP_ENDPOINTS.jobContinue(id), {
    method: "POST",
    body: { index, stage },
  });
}

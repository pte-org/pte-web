import type { QuestionGenerationBatchResponse } from "@pte/api-client";

/**
 * Step by step, the server keeps a job waiting for Continue as PENDING, holding its lane. The page shows it as what it
 * is to the person, running, so a reload never turns it into a job waiting for its turn.
 */
export function heldAsRunning(batch: QuestionGenerationBatchResponse): QuestionGenerationBatchResponse {
  if (!batch.children.some((job) => job.status === "PENDING" && job.heldStage)) return batch;
  return {
    ...batch,
    children: batch.children.map((job) => (job.status === "PENDING" && job.heldStage ? { ...job, status: "RUNNING" } : job)),
  };
}

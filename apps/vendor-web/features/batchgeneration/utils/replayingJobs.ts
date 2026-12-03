import type { QuestionGenerationJobStatus } from "@pte/api-client";
import { TERMINAL_JOB_STATUSES } from "../../questiongeneration/liveConstants";

/** Whether a job opened now joins the jobs watched while running: only when the server has not finished it. */
export function opensLive(status: QuestionGenerationJobStatus | undefined): boolean {
  return status !== undefined && !TERMINAL_JOB_STATUSES.includes(status);
}

import type { QuestionGenerationJobResponse } from "@pte/api-client";
import { ACTIVE_JOB_STATUSES } from "../../liveConstants";
import { EMPTY_JOB } from "./initialState";
import type { JobReplay, ReplayState } from "./storeTypes";

export const jobOf = (state: ReplayState, jobId: string): JobReplay => state.jobs[jobId] ?? EMPTY_JOB;

/** The job still runs or waits to run; a job not loaded yet counts as running. */
export const isRunning = (record: QuestionGenerationJobResponse | null): boolean =>
  record === null || ACTIVE_JOB_STATUSES.includes(record.status);

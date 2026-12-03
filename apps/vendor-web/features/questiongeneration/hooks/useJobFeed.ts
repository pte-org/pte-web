"use client";

import { useEffect } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getQuestionGenerationJob, type QuestionGenerationJobResponse } from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { useQuestionGenerationTaskTypes } from "../api";
import { GENERATION_JOBS_QUERY_KEY } from "../constants";
import { ACTIVE_JOB_STATUSES, LIVE_JOB_REFRESH_MS } from "../liveConstants";
import type { Script } from "../replay";
import type { LiveConnection } from "../replay/store";
import type { LiveItems } from "../utils/liveItems";
import { useFrameContext } from "./useFrameContext";
import { useReplayActions } from "./useReplayActions";
import { useJobReplay } from "./useReplayStore";

export interface LiveJob {
  job: UseQueryResult<QuestionGenerationJobResponse, Error>;
  items: LiveItems;
  /** The steps of each question in the order they ran (see `replay/`); only ever grows while the page is open. */
  script: Script;
  connection: LiveConnection;
}

const isActive = (job: QuestionGenerationJobResponse | undefined): boolean =>
  job === undefined || ACTIVE_JOB_STATUSES.includes(job.status);

/**
 * Feeds the page's replay store with one job: its record, reloaded while it runs (it says how each question ended,
 * which enters the script only through settleOutcome), and what its task type means for the replay. The stream itself
 * is opened by the store's stream manager, not here, so nothing depends on which panel is on screen.
 */
export function useJobFeed(jobId: string): UseQueryResult<QuestionGenerationJobResponse, Error> {
  const actions = useReplayActions();
  const job = useQuery({
    queryKey: [GENERATION_JOBS_QUERY_KEY, jobId],
    queryFn: () => getQuestionGenerationJob(apiClient, jobId),
    refetchInterval: (query) => (isActive(query.state.data) ? LIVE_JOB_REFRESH_MS : false),
  });
  const { data: taskTypes = [] } = useQuestionGenerationTaskTypes();
  const taskType = taskTypes.find((type) => type.taskType === job.data?.taskType);
  const { context } = useFrameContext(job.data?.taskType, taskType?.needsAudio ?? false, taskType?.needsImage ?? false);
  const record = job.data;
  useEffect(() => {
    if (record) actions.applyRecord(jobId, record);
  }, [actions, jobId, record]);
  useEffect(() => {
    if (record) actions.setContext(jobId, context);
  }, [actions, jobId, record, context]);
  return job;
}

/** One job as the page has received it: its record query, its stream and its connection. */
export function useStoreJob(jobId: string): LiveJob {
  const job = useJobFeed(jobId);
  const { items, script, connection } = useJobReplay(jobId);
  return { job, items, script, connection };
}

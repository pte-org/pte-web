"use client";

import { useCallback, useState } from "react";
import type { QuestionGenerationBatchResponse } from "@pte/api-client";
import { TERMINAL_BATCH_STATUSES } from "../constants";
import { opensLive, replayingJobs } from "../utils/replayingJobs";
import { focusedJobId, nextJobId, previousJobId, unseenJobIds } from "../utils/jobExpansion";

export interface BatchFocus {
  finished: boolean;
  focusedId: string | null;
  /** The results grid is shown instead of a job. */
  showResults: boolean;
  focus: (jobId: string | null) => void;
  nextId: string | null;
  previousId: string | null;
  unseen: ReadonlySet<string>;
  replayDone: boolean;
  setReplayDone: (done: boolean) => void;
  /**
   * Jobs opened while they still ran whose replay has not played to the end: only these read as running ahead of the
   * server. A job first opened after the server finished it reads as finished and opens on its result.
   */
  replaying: ReadonlySet<string>;
}

/**
 * Which job the batch page shows. The first job followed is kept on screen whatever the server does next (the server
 * is often done long before the replay), and the page only moves to another job or to the results when asked to.
 */
export function useBatchFocus(batch: QuestionGenerationBatchResponse): BatchFocus {
  const [picked, setPicked] = useState<string | null>(null);
  // The whole batch's results were asked for (a results filter was picked). Kept apart from "nothing picked yet",
  // which follows the running job: while the batch is still open (running or paused), dropping the pick alone would
  // only follow the server's current job again.
  const [showingAll, setShowingAll] = useState(false);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [played, setPlayed] = useState<ReadonlySet<string>>(new Set());
  const [watchedLive, setWatchedLive] = useState<ReadonlySet<string>>(new Set());
  const finished = TERMINAL_BATCH_STATUSES.includes(batch.status);
  const jobs = batch.children;
  // Opened while the batch runs: the job followed first is pinned. Opened after it ended: the results come first.
  const followed = finished ? picked : focusedJobId(jobs, picked, batch.currentJobPublicId);
  if (!finished && !showingAll && picked === null && followed !== null) setPicked(followed);
  const focusedId = showingAll ? null : followed;
  if (focusedId !== null && !seen.has(focusedId)) {
    setSeen(new Set(seen).add(focusedId));
    if (opensLive(jobs.find((job) => job.jobPublicId === focusedId)?.status)) setWatchedLive(new Set(watchedLive).add(focusedId));
  }
  const focused = jobs.some((job) => job.jobPublicId === focusedId);
  // Stable per job: the live panel reports through it from an effect.
  const setReplayDone = useCallback(
    (done: boolean) => {
      // A replay that reached its end stays done; going back to it later replays nothing more.
      if (!done || focusedId === null) return;
      setPlayed((current) => (current.has(focusedId) ? current : new Set(current).add(focusedId)));
    },
    [focusedId],
  );
  const replaying = replayingJobs(watchedLive, played);
  // A job picked shows that job; none picked shows every result, whatever the batch is doing.
  const focus = useCallback((jobId: string | null): void => {
    setShowingAll(jobId === null);
    if (jobId !== null) setPicked(jobId);
  }, []);

  return {
    finished,
    focusedId,
    showResults: showingAll || (finished && !focused),
    focus,
    nextId: nextJobId(jobs, focusedId, seen),
    previousId: previousJobId(jobs, focusedId),
    unseen: unseenJobIds(jobs, seen),
    replayDone: focusedId !== null && played.has(focusedId),
    setReplayDone,
    replaying,
  };
}

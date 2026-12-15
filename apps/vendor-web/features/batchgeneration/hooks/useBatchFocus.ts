"use client";

import { useCallback, useMemo, useState } from "react";
import type { QuestionGenerationBatchResponse } from "@pte/api-client";
import { TERMINAL_BATCH_STATUSES } from "../constants";
import { opensLive } from "../utils/replayingJobs";
import type { SavedBatchReplay } from "../utils/replayMemory";
import { focusedJobId, nextJobId, previousJobId, runningJobs, unseenJobIds } from "../utils/jobExpansion";

export interface BatchFocus {
  finished: boolean;
  focusedId: string | null;
  /** The results grid is shown instead of a job. */
  showResults: boolean;
  focus: (jobId: string | null) => void;
  nextId: string | null;
  previousId: string | null;
  unseen: ReadonlySet<string>;
  /**
   * The jobs seen running while the page was open (or opened while they ran), in run order: the page replays these. A
   * job first opened after the server finished it is not among them, and opens on its result.
   */
  watched: readonly string[];
}

/**
 * Which job the batch page shows. The first job followed is kept on screen whatever the server does next (the server
 * is often done long before the replay), and the page only moves to another job or to the results when asked to.
 */
export function useBatchFocus(
  batch: QuestionGenerationBatchResponse,
  saved: SavedBatchReplay | null = null,
): BatchFocus {
  // After a reload, the replay goes on where it stood: the same job on screen, the same jobs still replayed.
  const [picked, setPicked] = useState<string | null>(saved?.focusedId ?? null);
  // The whole batch's results were asked for (a results filter was picked). Kept apart from "nothing picked yet",
  // which follows the running job: while the batch is still open (running or paused), dropping the pick alone would
  // only follow the server's current job again.
  const [showingAll, setShowingAll] = useState(false);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [watchedLive, setWatchedLive] = useState<ReadonlySet<string>>(() => new Set(saved?.watched ?? []));
  const finished = TERMINAL_BATCH_STATUSES.includes(batch.status);
  const jobs = batch.children;
  // Opened while the batch runs: the job followed first is pinned. Opened after it ended: the results come first.
  const followed = finished ? picked : focusedJobId(jobs, picked, batch.currentJobPublicId);
  if (!finished && !showingAll && picked === null && followed !== null) setPicked(followed);
  const focusedId = showingAll ? null : followed;
  // Every lane seen running is replayed (on screen or in the background), so each one reads as running until its
  // replay is over, not only the one opened.
  const runningNow = runningJobs(jobs).map((job) => job.jobPublicId).filter((jobId) => !watchedLive.has(jobId));
  if (runningNow.length > 0) setWatchedLive(new Set([...watchedLive, ...runningNow]));
  if (focusedId !== null && !seen.has(focusedId)) {
    setSeen(new Set(seen).add(focusedId));
    if (opensLive(jobs.find((job) => job.jobPublicId === focusedId)?.status)) setWatchedLive(new Set(watchedLive).add(focusedId));
  }
  const focused = jobs.some((job) => job.jobPublicId === focusedId);
  const watchedKey = jobs.filter((job) => watchedLive.has(job.jobPublicId))
    .sort((left, right) => left.batchSeq - right.batchSeq).map((job) => job.jobPublicId).join(",");
  // Stable while the same jobs are watched, so the replay store is told only when the list changes.
  const watched = useMemo(() => (watchedKey === "" ? [] : watchedKey.split(",")), [watchedKey]);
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
    watched,
  };
}

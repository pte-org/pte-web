"use client";

import { useEffect, type ReactElement, type ReactNode } from "react";
import { Alert, Skeleton, useLocale } from "@pte/ui";
import { useQuestionGenerationTaskTypes } from "../api";
import { useStoreJob } from "../hooks/useJobFeed";
import { isWaiting, LIVE_TEXT, TERMINAL_JOB_STATUSES } from "../liveConstants";
import { JobOutcomeList } from "./_JobOutcomeList";
import { LiveJobItemList } from "./_LiveJobItemList";

export type LiveJobView = "live" | "outcome" | "pending";

interface LiveJobPanelProps {
  jobId: string;
  /** Told whether the replay of the question shown is over. */
  onReplayDone?: (done: boolean) => void;
  /**
   * Told what the panel can show: "live" once there is something to play, "outcome" once a finished job's stream has
   * closed with nothing in it, "pending" until either is known.
   */
  onView?: (view: LiveJobView) => void;
  /** Buttons of the page beside the replay controls (the batch page's cancel of this question). */
  actions?: ReactNode;
}

/**
 * One generation job shown inside another page: its questions as the agents write them, replayed even after the job
 * ended while the stream still holds them; otherwise what it saved and why the rest failed. The job's stream and
 * replay belong to the page's replay store, so mounting or leaving this panel changes neither.
 */
export const LiveJobPanel = ({ jobId, onReplayDone, onView, actions }: LiveJobPanelProps): ReactElement => {
  const { locale } = useLocale();
  const lang = locale === "vi" ? "vi" : "en";
  const text = LIVE_TEXT[lang];
  const { job: jobQuery, items, connection } = useStoreJob(jobId);
  const { data: taskTypes = [] } = useQuestionGenerationTaskTypes();
  const job = jobQuery.data;
  const ended = job !== undefined && TERMINAL_JOB_STATUSES.includes(job.status);
  const playable = Object.keys(items).length > 0;
  const view: LiveJobView =
    job === undefined ? "pending" : !ended || playable ? "live" : connection === "closed" ? "outcome" : "pending";
  useEffect(() => {
    // A finished job with nothing left to play must not keep reading as running.
    if (view === "outcome") onReplayDone?.(true);
    onView?.(view);
  }, [view, onReplayDone, onView]);

  if (jobQuery.isError) return <Alert tone="error">{text.jobLoadError}</Alert>;
  if (!job) return <Skeleton className="h-24 w-full" />;

  const finished = TERMINAL_JOB_STATUSES.includes(job.status);
  // The server is usually done long before the screen has replayed the question, so a job that ended keeps its live
  // view while the stream still holds its text; the outcome list is only for a job whose replay is no longer kept.
  const replayable = Object.keys(items).length > 0;
  const showLive = !finished || replayable;
  // A finished job whose stream has not answered yet may still have a replay: wait for it rather than showing the
  // outcome list for a moment and then swapping it for the replay.
  const awaitingReplay = finished && !replayable && connection !== "closed";
  const taskType = taskTypes.find((type) => type.taskType === job.taskType);
  return (
    <div className="space-y-3">
      {/* Shown only while nothing has arrived: with questions on screen a reconnect needs no line that shifts them. */}
      {!finished && !isWaiting(job) && connection !== "open" && !replayable && (
        <p className="text-xs text-[var(--ink-muted)]">
          {connection === "reconnecting" ? text.reconnecting : text.connecting}
        </p>
      )}
      {awaitingReplay && <Skeleton className="h-24 w-full" />}
      {!showLive &&
        !awaitingReplay &&
        job.items.length > 0 &&
        <JobOutcomeList job={job} lang={lang} text={text} />}
      {showLive && (
        <LiveJobItemList
          job={job}
          items={items}
          lang={lang}
          text={text}
          needsAudio={taskType?.needsAudio ?? false}
          needsImage={taskType?.needsImage ?? false}
          onReplayDone={onReplayDone}
          jobId={jobId}
          pageActions={actions}
        />
      )}
    </div>
  );
};

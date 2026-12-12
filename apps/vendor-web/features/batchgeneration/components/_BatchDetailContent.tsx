"use client";

import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import type {
  QuestionGenerationBatchQuestion,
  QuestionGenerationBatchResponse,
} from "@pte/api-client";
import { useRouter } from "next/navigation";
import { Alert, ConfirmDialog, DashboardCard, PageHeader, cn, useLocale, useToast } from "@pte/ui";
import { useCancelQuestionGenerationBatch } from "../api";
import { BATCH_CANCELLED_HREF, CANCELLABLE_BATCH_STATUSES, TERMINAL_BATCH_STATUSES } from "../constants";
import { useBatchFocus } from "../hooks/useBatchFocus";
import type { BatchMessages } from "../messages/en";
import { batchAsWatched } from "../utils/batchAsWatched";
import { slotsAsWatched } from "../utils/slotsAsWatched";
import { batchErrorMessage } from "../utils/batchError";
import { nextJobFilter, type JobFilter } from "../utils/jobFilter";
import { failureLabel } from "../../questiongeneration/utils/failureLabel";
import { TERMINAL_JOB_STATUSES } from "../../questiongeneration/liveConstants";
import { JobFeed } from "../../questiongeneration/components/JobFeed";
import { LiveJobPanel, type LiveJobView } from "../../questiongeneration/components/LiveJobPanel";
import { useReplayActions } from "../../questiongeneration/hooks/useReplayActions";
import { useReplayLanes, useReplaySelector } from "../../questiongeneration/hooks/useReplayStore";
import { isReplaying, unshownQuestionIds } from "../../questiongeneration/replay/store";
import { useReplayStoreInstance } from "../../questiongeneration/hooks/useReplayStore";
import { useBatchReplayMemory } from "../hooks/useBatchReplayMemory";
import { readBatchReplay } from "../utils/replayMemory";
import { BatchActions } from "./_BatchActions";
import { CancelQuestionButton } from "./_CancelQuestionButton";
import { BatchFocusNav } from "./_BatchFocusNav";
import { BatchResults } from "./_BatchResults";
import { BatchSidebar } from "./_BatchSidebar";

interface BatchDetailContentProps {
  batch: QuestionGenerationBatchResponse;
  slots: readonly QuestionGenerationBatchQuestion[];
  messages: BatchMessages;
}

/**
 * The loaded batch. The job being watched stays on screen until the person moves on, even after the server finished
 * it or the whole batch; the other jobs keep running meanwhile.
 */
const PAUSED_BATCH_STATUSES: readonly string[] = ["PAUSING", "PAUSED"];

export const BatchDetailContent = ({
  batch,
  slots,
  messages,
}: BatchDetailContentProps): ReactElement => {
  const { locale } = useLocale();
  const { showToast } = useToast();
  const router = useRouter();
  const cancel = useCancelQuestionGenerationBatch();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [jobFilter, setJobFilter] = useState<JobFilter>("all");
  // Where the replay stood before a reload of the page, read once.
  const [saved] = useState(() => readBatchReplay(batch.publicId));
  const focus = useBatchFocus(batch, saved);
  const replayStore = useReplayStoreInstance();
  // What the panel of the focused job can show. A finished job stays in the results grid until the panel knows it has
  // something to play, so picking one never flashes a loading frame or the job buttons.
  const [panel, setPanel] = useState<{ jobId: string | null; view: LiveJobView }>({ jobId: null, view: "pending" });
  const focusedId = focus.focusedId;
  const onView = useCallback((view: LiveJobView): void => setPanel({ jobId: focusedId, view }), [focusedId]);
  const focused = batch.children.find((job) => job.jobPublicId === focus.focusedId);
  // The page's replay store plays every job watched running, as many at once as the batch runs.
  const replayActions = useReplayActions();
  const { watched } = focus;
  useEffect(() => replayActions.follow(watched), [replayActions, watched]);
  useEffect(() => {
    if (saved) replayActions.restoreMarks(saved.marks);
  }, [replayActions, saved]);
  // A paused batch stops its running round on the server, so the screen stops where it is instead of playing it out.
  const paused = PAUSED_BATCH_STATUSES.includes(batch.status);
  // Paused on screen only: the server was already done, so only the replay stops.
  const [pausedOnScreen, setPausedOnScreen] = useState(saved?.paused ?? false);
  useEffect(() => replayActions.setFrozen(paused || pausedOnScreen), [replayActions, paused, pausedOnScreen]);
  const lanes = useReplayLanes();
  const replayingKey = useReplaySelector(`replaying:${watched.join(",")}`,
    (state) => watched.filter((jobId) => isReplaying(state, jobId)).join(","));
  const replaying = useMemo(() => new Set(replayingKey === "" ? [] : replayingKey.split(",")), [replayingKey]);
  const laneIds = useMemo(() => new Set(lanes.map((lane) => lane.jobId)), [lanes]);
  const laneStates = useMemo(() => Object.fromEntries(lanes.map((lane) => [lane.jobId, lane])), [lanes]);
  // What the sidebar and the notice say follows the replay, not the server running ahead of it.
  const watchedBatch = batchAsWatched(batch, replaying, laneIds);
  const shownFinished = TERMINAL_BATCH_STATUSES.includes(watchedBatch.status);
  // The server is done and the screen is not: every button acts on what the screen shows.
  const aheadOfScreen = TERMINAL_BATCH_STATUSES.includes(batch.status) && !shownFinished;
  const shown = aheadOfScreen && pausedOnScreen ? { ...watchedBatch, status: "PAUSED" as const, pauseExpiresAt: null } : watchedBatch;
  // As the screen shows it: a question still being made on screen may be cancelled alone, in a batch still running.
  const shownFocused = shown.children.find((job) => job.jobPublicId === focusedId);
  const questionCancellable = shownFocused !== undefined && !TERMINAL_JOB_STATUSES.includes(shownFocused.status)
    && shownFocused.status !== "CANCELLING" && CANCELLABLE_BATCH_STATUSES.includes(shown.status);
  const forgetReplay = useBatchReplayMemory({ batchId: batch.publicId, replaying: [...replaying], focusedId,
    paused: pausedOnScreen, done: shownFinished });

  // The result cards never show a question the replay has not finished showing.
  const shownSlots = useMemo(() => slotsAsWatched(slots, replaying,
    Object.fromEntries(lanes.map((lane) => [lane.jobId, lane.stage]))), [slots, replaying, lanes]);
  const gridOnly = focus.showResults;
  const focusedEnded = focused !== undefined && TERMINAL_JOB_STATUSES.includes(focused.status);
  const panelView = panel.jobId === focusedId ? panel.view : "pending";
  const replayingFocused = focused !== undefined && replaying.has(focused.jobPublicId);
  const inGrid = !gridOnly && focusedEnded && (!replayingFocused || panelView !== "live");

  const handleCancel = (): void =>
    cancel.mutate({ id: batch.publicId, discardQuestionIds: unshownQuestionIds(replayStore.getState(), [...replaying]) }, {
      onSuccess: () => {
        forgetReplay();
        showToast(messages.cancelled, { tone: "success" });
        // Nothing is left to watch: back to the question bank the batch was started from.
        router.push(BATCH_CANCELLED_HREF);
      },
      onError: (cancelError) =>
        showToast(batchErrorMessage(cancelError, messages, "cancelError"), { tone: "error" }),
      onSettled: () => setConfirmingCancel(false),
    });
  const actions = (
    <BatchActions batch={aheadOfScreen ? shown : batch} messages={messages} onCancel={() => setConfirmingCancel(true)}
      local={aheadOfScreen ? { onPause: () => setPausedOnScreen(true), onResume: () => setPausedOnScreen(false) } : undefined} />
  );

  return (
    <div className="space-y-4">
      <PageHeader title={messages.detailTitle} />
      {batch.failureCode ? (
        <Alert tone="warning">{`${messages.summaryFailure}: ${failureLabel(batch.failureCode, locale === "vi" ? "vi" : "en")}`}</Alert>
      ) : null}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start">
        <aside className="xl:sticky xl:top-4">
          <BatchSidebar
            batch={shown}
            messages={messages}
            focusedId={focus.focusedId}
            onFocus={focus.focus}
            unseen={focus.unseen}
            filter={jobFilter}
            onFilter={(clicked) => setJobFilter((current) => nextJobFilter(current, clicked))}
            replaying={replaying}
            laneStates={laneStates}
            actions={actions}
          />
        </aside>
        <DashboardCard>
          {gridOnly || inGrid ? (
            <BatchResults
              batchId={batch.publicId}
              slots={shownSlots}
              messages={messages}
              onWatch={focus.focus}
              jobId={inGrid ? focused?.jobPublicId : undefined}
              onShowAll={() => focus.focus(null)}
            />
          ) : (
            <BatchFocusNav focus={focus} finished={shownFinished} messages={messages} />
          )}
          {focused ? (
            <div className={cn("mt-3", inGrid && "hidden")}>
              <LiveJobPanel
                key={focused.jobPublicId}
                jobId={focused.jobPublicId}
                onView={onView}
                actions={questionCancellable ? (
                  <CancelQuestionButton batchId={batch.publicId} jobId={focused.jobPublicId} messages={messages}
                    onCancelled={() => {
                      // On to the next question still being made, so the results never show ahead of the replay.
                      const next = watched.find((jobId) => jobId !== focused.jobPublicId && replaying.has(jobId));
                      if (next) focus.focus(next);
                    }} />
                ) : undefined}
              />
            </div>
          ) : (
            !gridOnly && <p className="mt-3 text-sm text-[var(--ink-muted)]">{messages.focusEmpty}</p>
          )}
        </DashboardCard>
      </div>
      {watched.map((jobId) => <JobFeed key={jobId} jobId={jobId} />)}
      <ConfirmDialog
        open={confirmingCancel}
        title={messages.cancelTitle}
        description={messages.cancelDescription}
        confirmLabel={messages.cancelConfirm}
        cancelLabel={messages.cancelKeep}
        tone="danger"
        isConfirming={cancel.isPending}
        onConfirm={handleCancel}
        onClose={() => setConfirmingCancel(false)}
      />
    </div>
  );
};

"use client";

import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import type {
  QuestionGenerationBatchQuestion,
  QuestionGenerationBatchResponse,
} from "@pte/api-client";
import { useRouter } from "next/navigation";
import { Alert, ConfirmDialog, DashboardCard, PageHeader, cn, useLocale, useToast } from "@pte/ui";
import { useCancelQuestionGenerationBatch } from "../api";
import { BATCH_CANCELLED_HREF, TERMINAL_BATCH_STATUSES } from "../constants";
import { useBatchFocus } from "../hooks/useBatchFocus";
import type { BatchMessages } from "../messages/en";
import { batchAsWatched } from "../utils/batchAsWatched";
import { batchErrorMessage } from "../utils/batchError";
import { nextJobFilter, type JobFilter } from "../utils/jobFilter";
import { failureLabel } from "../../questiongeneration/utils/failureLabel";
import { TERMINAL_JOB_STATUSES } from "../../questiongeneration/liveConstants";
import { JobFeed } from "../../questiongeneration/components/JobFeed";
import { LiveJobPanel, type LiveJobView } from "../../questiongeneration/components/LiveJobPanel";
import { useReplayActions } from "../../questiongeneration/hooks/useReplayActions";
import { useReplayLanes, useReplaySelector } from "../../questiongeneration/hooks/useReplayStore";
import { isReplaying } from "../../questiongeneration/replay/store";
import { BatchActions } from "./_BatchActions";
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
  const focus = useBatchFocus(batch);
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
  // A paused batch stops its running round on the server, so the screen stops where it is instead of playing it out.
  const paused = PAUSED_BATCH_STATUSES.includes(batch.status);
  useEffect(() => replayActions.setFrozen(paused), [replayActions, paused]);
  const lanes = useReplayLanes();
  const replayingKey = useReplaySelector(`replaying:${watched.join(",")}`,
    (state) => watched.filter((jobId) => isReplaying(state, jobId)).join(","));
  const replaying = useMemo(() => new Set(replayingKey === "" ? [] : replayingKey.split(",")), [replayingKey]);
  const laneIds = useMemo(() => new Set(lanes.map((lane) => lane.jobId)), [lanes]);
  const laneStates = useMemo(() => Object.fromEntries(lanes.map((lane) => [lane.jobId, lane])), [lanes]);
  // What the sidebar and the notice say follows the replay, not the server running ahead of it.
  const shown = batchAsWatched(batch, replaying, laneIds);
  const shownFinished = TERMINAL_BATCH_STATUSES.includes(shown.status);

  const gridOnly = focus.showResults;
  const focusedEnded = focused !== undefined && TERMINAL_JOB_STATUSES.includes(focused.status);
  const panelView = panel.jobId === focusedId ? panel.view : "pending";
  const replayingFocused = focused !== undefined && replaying.has(focused.jobPublicId);
  const inGrid = !gridOnly && focusedEnded && (!replayingFocused || panelView !== "live");

  const handleCancel = (): void =>
    cancel.mutate(batch.publicId, {
      onSuccess: () => {
        showToast(messages.cancelled, { tone: "success" });
        // Nothing is left to watch: back to the question bank the batch was started from.
        router.push(BATCH_CANCELLED_HREF);
      },
      onError: (cancelError) =>
        showToast(batchErrorMessage(cancelError, messages, "cancelError"), { tone: "error" }),
      onSettled: () => setConfirmingCancel(false),
    });
  const actions = (
    <BatchActions batch={batch} messages={messages} onCancel={() => setConfirmingCancel(true)} />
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
              slots={slots}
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

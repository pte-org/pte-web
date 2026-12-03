"use client";

import { useEffect, useState, type ReactElement } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  ConfirmDialog,
  DashboardCard,
  Skeleton,
  useDashboardBreadcrumbLabel,
  useLocale,
  useToast,
} from "@pte/ui";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { QUESTIONS_QUERY_KEY } from "@/features/questionbank/constants";
import { useCancelQuestionGenerationJob, useQuestionGenerationTaskTypes } from "../api";
import { useStoreJob } from "../hooks/useJobFeed";
import { useReplayActions } from "../hooks/useReplayActions";
import { isWaiting, LIVE_TEXT, formFillHref, TERMINAL_JOB_STATUSES } from "../liveConstants";
import { generatedValues, storeGeneratedFill } from "../utils/generatedFill";
import { ImageFallbackDialog } from "./_ImageFallbackDialog";
import { LiveJobItemList } from "./_LiveJobItemList";
import { ReplayStoreProvider } from "./ReplayStoreProvider";

interface LiveGenerationViewProps {
  jobId: string;
}

/** Follows one generation job: the questions as chips, and the one picked as its agents write it. */
export const LiveGenerationView = ({ jobId }: LiveGenerationViewProps): ReactElement => (
  <ReplayStoreProvider capacity={1}>
    <LiveGenerationContent jobId={jobId} />
  </ReplayStoreProvider>
);

const LiveGenerationContent = ({ jobId }: LiveGenerationViewProps): ReactElement => {
  const { locale } = useLocale();
  const lang = locale === "vi" ? "vi" : "en";
  const text = LIVE_TEXT[lang];
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { job: jobQuery, items, connection } = useStoreJob(jobId);
  const replayActions = useReplayActions();
  useEffect(() => replayActions.follow([jobId]), [replayActions, jobId]);
  const { data: taskTypes = [] } = useQuestionGenerationTaskTypes();
  const cancel = useCancelQuestionGenerationJob();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const job = jobQuery.data;
  useDashboardBreadcrumbLabel(pathname, job ? `${text.title}: ${job.taskType}` : undefined);
  // A job started from the question form ends READY, unsaved: the person looks it over, then continues to the form,
  // where it is saved. The question is handed over in this tab, since the live feed is not followed once it is over.
  const readyIndex = job?.items.find((record) => record.stage === "READY")?.index;
  const readyValues = readyIndex === undefined ? null : generatedValues(items[readyIndex]);
  // Compared as text, so a re-render with the same question does not restart the pause.
  const readyJson = readyValues ? JSON.stringify(readyValues) : null;
  const continueToForm = (): void => {
    if (!readyJson) return;
    storeGeneratedFill(jobId, readyJson);
    router.replace(formFillHref(jobId));
  };

  if (jobQuery.isError) return <Alert tone="error">{text.jobLoadError}</Alert>;
  if (!job) return <Skeleton className="h-96 w-full" />;

  const finished = TERMINAL_JOB_STATUSES.includes(job.status);
  const taskType = taskTypes.find((type) => type.taskType === job.taskType);
  const done = job.succeededCount + job.failedCount;

  const stop = (): void =>
    cancel.mutate(jobId, {
      onSuccess: () => {
        setConfirmingCancel(false);
        showToast(text.stopRequested);
        void queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
      },
      onError: (error) => {
        setConfirmingCancel(false);
        showToast(getUserFacingApiErrorMessage(error, text.cancelError), { tone: "error" });
      },
    });

  return (
    <DashboardCard className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold">
          {text.title}: <span className="font-mono">{job.taskType}</span>
        </h1>
        <span className="text-sm text-[var(--ink-muted)]">
          {text.progress
            .replace("{done}", String(done))
            .replace("{total}", String(job.requestedCount))}
          {job.failedCount > 0 &&
            ` · ${text.failedCount.replace("{count}", String(job.failedCount))}`}
        </span>
        {!finished && !isWaiting(job) && connection !== "open" && (
          <span className="text-xs text-[var(--ink-muted)]">
            {connection === "reconnecting" ? text.reconnecting : text.connecting}
          </span>
        )}
        <div className="ml-auto flex gap-2">
          {!finished && (
            <Button
              variant="secondary"
              onClick={() => setConfirmingCancel(true)}
              disabled={cancel.isPending || job.status === "CANCELLING"}
            >
              {job.status === "CANCELLING" ? text.stopping : text.cancel}
            </Button>
          )}
        </div>
      </div>
      {readyJson && (
        <Alert tone="info">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{text.readyToSave}</span>
            <Button onClick={continueToForm}>{text.continueToForm}</Button>
          </div>
        </Alert>
      )}
      <LiveJobItemList
        job={job}
        items={items}
        lang={lang}
        text={text}
        needsAudio={taskType?.needsAudio ?? false}
        needsImage={taskType?.needsImage ?? false}
        jobId={jobId}
      />
      <ImageFallbackDialog job={job} finished={finished} text={text} />
      <ConfirmDialog
        open={confirmingCancel}
        title={text.cancelTitle}
        description={text.cancelBody}
        confirmLabel={text.cancelConfirm}
        cancelLabel={text.cancelBack}
        tone="warning"
        isConfirming={cancel.isPending}
        onConfirm={stop}
        onClose={() => setConfirmingCancel(false)}
      />
    </DashboardCard>
  );
};

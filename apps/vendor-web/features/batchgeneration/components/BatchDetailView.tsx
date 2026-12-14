"use client";

import type { ReactElement } from "react";
import { usePathname } from "next/navigation";
import { Alert, DashboardLoadingState, useDashboardBreadcrumbLabel } from "@pte/ui";
import { useAiStatus } from "../../aiadmin/api";
import { ReplayStoreProvider } from "../../questiongeneration/components/ReplayStoreProvider";
import { useBatchQuestions, useQuestionGenerationBatch } from "../api";
import { DEFAULT_BATCH_LANES } from "../constants";
import { useBatchMessages } from "../messages/useBatchMessages";
import { batchErrorMessage } from "../utils/batchError";
import { heldAsRunning } from "../utils/heldAsRunning";
import { BatchDetailContent } from "./_BatchDetailContent";

interface BatchDetailViewProps {
  batchId: string;
}

/** One batch: progress, lanes and jobs on the left; the job being watched (or the results) on the right. */
export const BatchDetailView = ({ batchId }: BatchDetailViewProps): ReactElement => {
  const messages = useBatchMessages();
  const pathname = usePathname();
  const { data: batch, isLoading, error } = useQuestionGenerationBatch(batchId);
  const { data: slots = [] } = useBatchQuestions(batchId, batch);
  // The page replays as many jobs at once as one batch runs; the setting may be unreadable for this role.
  const lanes = useAiStatus().data?.limits.maxConcurrentJobsPerBatch ?? DEFAULT_BATCH_LANES;
  useDashboardBreadcrumbLabel(pathname, batch ? messages.detailTitle : undefined);

  if (isLoading) return <DashboardLoadingState variant="table" />;
  if (error || !batch) {
    return <Alert tone="error">{batchErrorMessage(error, messages, "detailLoadError")}</Alert>;
  }
  return (
    <ReplayStoreProvider capacity={lanes}>
      <BatchDetailContent batch={heldAsRunning(batch)} slots={slots} messages={messages} />
    </ReplayStoreProvider>
  );
};

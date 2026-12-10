"use client";

import { useMemo, useState, type ReactElement } from "react";
import type { QuestionGenerationTaskTypeResponse } from "@pte/api-client";
import { LoadingState, Modal } from "@pte/ui";
import {
  useQuestionGenerationCefrMix,
  useQuestionGenerationPresets,
  useQuestionGenerationQuota,
  useQuestionGenerationTaskTypes,
} from "../api";
import { useGenerationSelection } from "../hooks/useGenerationSelection";
import { useGenerationSubmit } from "../hooks/useGenerationSubmit";
import { useLastGenerationSelection } from "../hooks/useLastGenerationSelection";
import { formatMessage, useDialogMessages } from "../messages/useDialogMessages";
import { mixShares } from "../utils/generationMix";
import {
  estimateSeconds,
  maxItemsPerBatch,
  quotaRemaining,
  selectionTotal,
  validateSelection,
} from "../utils/generationSelection";
import { GenerationDialogConfirms, type GenerationConfirm } from "./_GenerationDialogConfirms";
import { GenerationDialogFooter } from "./_GenerationDialogFooter";
import { GenerationDialogNotices } from "./_GenerationDialogNotices";
import { GenerationMatrix } from "./_GenerationMatrix";
import { GenerationMixSlot, GenerationSharedTopics } from "./_GenerationMixNote";
import { GenerationMatrixToolbar } from "./_GenerationMatrixToolbar";
import { GenerationSidebar } from "./_GenerationSidebar";

export interface GenerationDialogProps {
  open: boolean;
  onClose: () => void;
  /** The editor's task type: pre-filled with 1 question, and the only type that keeps the in-form preview. */
  currentTaskType?: string;
  /** The editor form has unsaved input: starting a batch (which leaves the page) asks first. */
  isEditorDirty?: boolean;
  /** A single preview job was accepted; the caller follows it (live page, then back into the form). */
  onSingleJobCreated: (jobId: string) => void;
}

/** Centered popup to generate any mix of task types and levels; mounted fresh on every open. */
export const GenerationDialog = (props: GenerationDialogProps): ReactElement | null => {
  const { data: taskTypes } = useQuestionGenerationTaskTypes();
  const messages = useDialogMessages();
  if (!props.open) return null;
  if (taskTypes) return <GenerationDialogContent {...props} taskTypes={taskTypes} />;
  return (
    <Modal open onClose={props.onClose} title={messages.title} size="extraWide">
      <LoadingState rows={6} />
    </Modal>
  );
};

interface ContentProps extends GenerationDialogProps {
  taskTypes: readonly QuestionGenerationTaskTypeResponse[];
}

const GenerationDialogContent = ({
  taskTypes,
  currentTaskType,
  isEditorDirty,
  onClose,
  onSingleJobCreated,
}: ContentProps): ReactElement => {
  const messages = useDialogMessages();
  const { data: quota } = useQuestionGenerationQuota();
  const { data: presets = [] } = useQuestionGenerationPresets();
  const { data: mix = null } = useQuestionGenerationCefrMix();
  const shares = useMemo(() => mixShares(mix), [mix]);
  const lastSelection = useLastGenerationSelection();
  const current = taskTypes.find((type) => type.taskType === currentTaskType);
  const state = useGenerationSelection(
    current ? { taskType: current.taskType, section: current.section } : undefined,
  );
  const submit = useGenerationSubmit({
    selection: state.selection,
    currentTaskType,
    isEditorDirty,
    messages,
    onSingleJobCreated,
    onBatchStarted: lastSelection.remember,
    onClose,
  });
  const supported = useMemo(() => new Set(taskTypes.map((type) => type.taskType)), [taskTypes]);
  const cap = maxItemsPerBatch(quota);
  const total = selectionTotal(state.selection);
  const problem = validateSelection(state.selection, quota);
  // The reason the button is off stays next to it; the long form of a refusal is still in the side column.
  const footerHint =
    problem !== null && problem !== "EMPTY"
      ? formatMessage(messages[`problem${problem}`], { cap, remaining: quotaRemaining(quota) ?? 0 })
      : total === 0
        ? messages.submitHint
        : null;
  // A batch uses today's limit and cannot be taken back, so it is confirmed once. An editor with unsaved input
  // already asks before leaving the page, and that question is enough.
  const [confirm, setConfirm] = useState<GenerationConfirm | null>(null);
  const needsStartConfirm = submit.mode === "batch" && !isEditorDirty;
  // Closing drops a table the user has worked on (anything that can be undone was changed by hand).
  const requestClose = (): void => (state.canUndo ? setConfirm("discard") : onClose());
  const etaSeconds = estimateSeconds(state.selection, taskTypes);
  const batchBlocked = submit.mode === "batch" && submit.notice === "batchDisabled";

  return (
    <Modal
      open
      onClose={requestClose}
      title={messages.title}
      size="extraWide"
      stickyFooter
      isDismissDisabled={submit.isSubmitting}
      footer={
        <GenerationDialogFooter
          mode={submit.mode}
          total={total}
          hint={footerHint}
          isHintError={problem !== null && problem !== "EMPTY"}
          canSubmit={problem === null && !batchBlocked}
          isSubmitting={submit.isSubmitting}
          messages={messages}
          onCancel={requestClose}
          onSubmit={needsStartConfirm ? () => setConfirm("start") : submit.submit}
        />
      }
    >
      {/* Two columns only where the table and the 20rem side panel both fit. The modal body is the only scroll: the
          side column is short enough to stay pinned whole (a scroll of its own would nest two). In one
          column the side column dissolves (display: contents): the summary strip goes above the table, the rest
          below it. */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="order-2 min-w-0 space-y-4 xl:order-none">
          <GenerationMatrixToolbar
            taskTypes={taskTypes}
            presets={presets}
            shares={shares}
            supported={supported}
            cap={cap}
            last={lastSelection.last}
            state={state}
            messages={messages}
          />
          <GenerationMixSlot mix={mix} shares={shares} state={state} messages={messages} />
          <GenerationMatrix
            taskTypes={taskTypes}
            state={state}
            messages={messages}
            pictureEnabled={quota?.pictureEnabled === true}
          />
          <GenerationSharedTopics state={state} messages={messages} />
        </div>
        <div className="contents xl:sticky xl:-top-4 xl:flex xl:min-w-0 xl:flex-col xl:gap-4 xl:self-start xl:border-l xl:border-[var(--shell-border)] xl:pl-6">
          <GenerationSidebar
            state={state}
            total={total}
            etaSeconds={etaSeconds}
            quota={quota}
            presets={presets}
            mix={mix}
            shares={shares}
            cap={cap}
            messages={messages}
          />
          <div className="order-3 xl:order-none">
            <GenerationDialogNotices notice={submit.notice} messages={messages} />
          </div>
        </div>
      </div>
      <GenerationDialogConfirms
        open={confirm}
        messages={messages}
        total={total}
        etaSeconds={etaSeconds}
        pool={state.selection.pool}
        quotaLeft={quotaRemaining(quota)}
        isSubmitting={submit.isSubmitting}
        isLeaveOpen={submit.confirmLeaveOpen}
        onClose={() => setConfirm(null)}
        onStart={() => {
          setConfirm(null);
          submit.submit();
        }}
        onDiscard={onClose}
        onLeave={submit.confirmLeave}
        onLeaveCancel={submit.cancelLeave}
      />
    </Modal>
  );
};

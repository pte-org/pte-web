"use client";

import { useState, type ReactElement } from "react";
import { Button, ConfirmDialog, useToast } from "@pte/ui";
import { useReplayActions } from "../../questiongeneration/hooks/useReplayActions";
import { useReplayStoreInstance } from "../../questiongeneration/hooks/useReplayStore";
import { unshownQuestionIds } from "../../questiongeneration/replay/store";
import { useCancelBatchQuestion } from "../api";
import type { BatchMessages } from "../messages/en";
import { batchErrorMessage } from "../utils/batchError";

interface CancelQuestionButtonProps {
  batchId: string;
  jobId: string;
  messages: BatchMessages;
  /** The question is cancelled: the page moves on to another question still being made. */
  onCancelled?: () => void;
}

/**
 * Cancels the question on screen alone; the rest of the batch goes on. What the server saved of it that the screen
 * had not shown yet is discarded, and the replay stops where it stands.
 */
export const CancelQuestionButton = ({ batchId, jobId, messages, onCancelled }: CancelQuestionButtonProps): ReactElement => {
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelBatchQuestion(batchId);
  const store = useReplayStoreInstance();
  const actions = useReplayActions();
  const { showToast } = useToast();
  const handleConfirm = (): void =>
    cancel.mutate({ jobId, discardQuestionIds: unshownQuestionIds(store.getState(), [jobId]) }, {
      onSuccess: () => {
        actions.cancelOnScreen(jobId);
        showToast(messages.cancelQuestionDone, { tone: "success" });
        onCancelled?.();
      },
      onError: (error) => showToast(batchErrorMessage(error, messages, "cancelQuestionError"), { tone: "error" }),
      onSettled: () => setConfirming(false),
    });
  return (
    <>
      <Button type="button" variant="danger" size="sm" disabled={cancel.isPending} onClick={() => setConfirming(true)}>
        {messages.cancelQuestion}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={messages.cancelQuestionTitle}
        description={messages.cancelQuestionDescription}
        confirmLabel={messages.cancelQuestionConfirm}
        cancelLabel={messages.cancelKeep}
        tone="danger"
        isConfirming={cancel.isPending}
        onConfirm={handleConfirm}
        onClose={() => setConfirming(false)}
      />
    </>
  );
};

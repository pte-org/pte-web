"use client";

import { useState, type ReactElement } from "react";
import { Button, ConfirmDialog, useToast } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useApproveQuestions, useSubmitQuestionsForApproval } from "@/features/questionbank/api";
import { bulkResultMessage } from "../bulkResultMessage";
import { EXAM_STUDIO_TEXT } from "../constants";

export type ColumnBulkStep = "submit" | "approve";

interface ColumnBulkActionProps {
  step: ColumnBulkStep;
  /** Questions in the column; the button hides when there is none. */
  count: number;
}

type StudioText = typeof EXAM_STUDIO_TEXT;

const COPY = (text: StudioText, step: ColumnBulkStep) =>
  step === "submit"
    ? {
        button: text.SUBMIT_ALL_DRAFTS, title: text.SUBMIT_ALL_TITLE, body: text.SUBMIT_ALL_BODY, error: text.BULK_SUBMIT_ERROR,
        result: { done: text.BULK_SUBMIT_DONE, skipped: text.BULK_SUBMIT_SKIPPED, remaining: text.BULK_SUBMIT_REMAINING },
      }
    : {
        button: text.APPROVE_ALL, title: text.APPROVE_ALL_TITLE, body: text.APPROVE_ALL_BODY, error: text.BULK_APPROVE_ERROR,
        result: { done: text.BULK_APPROVE_DONE, skipped: text.BULK_APPROVE_SKIPPED, remaining: text.BULK_APPROVE_REMAINING },
      };

/**
 * Moves every question of a column one step in one request (drafts for approval, waiting ones approved), always after
 * a confirm that names how many. Shown only on the unfiltered board, since the server moves every question at that
 * step whatever the board's filters show.
 */
export const ColumnBulkAction = ({ step, count }: ColumnBulkActionProps): ReactElement | null => {
  const text = useAdminCopy(EXAM_STUDIO_TEXT);
  const submit = useSubmitQuestionsForApproval();
  const approve = useApproveQuestions();
  const mutation = step === "submit" ? submit : approve;
  const { showToast } = useToast();
  const [confirming, setConfirming] = useState(false);
  if (count === 0) return null;
  const copy = COPY(text, step);

  const run = (): void =>
    mutation.mutate({ all: true }, {
      onSuccess: (result) => {
        setConfirming(false);
        showToast(bulkResultMessage(result, copy.result), { tone: result.skipped.length > 0 ? "warning" : "success" });
      },
      onError: () => showToast(copy.error, { tone: "error" }),
    });

  return (
    <>
      <Button size="sm" variant="secondary" className="ml-auto" onClick={() => setConfirming(true)}>
        {copy.button}
      </Button>
      <ConfirmDialog
        open={confirming}
        title={copy.title}
        description={copy.body.replace("{count}", String(count))}
        confirmLabel={copy.button}
        cancelLabel={text.BULK_DELETE_CANCEL}
        tone="warning"
        isConfirming={mutation.isPending}
        onConfirm={run}
        onClose={() => !mutation.isPending && setConfirming(false)}
      />
    </>
  );
};

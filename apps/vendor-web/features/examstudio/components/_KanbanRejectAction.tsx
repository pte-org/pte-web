"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, useToast } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useRejectQuestion } from "@/features/questionbank/api";
import { RejectQuestionModal } from "@/features/questionbank/components/_RejectQuestionModal";
import { QUESTIONBANK_TEXT } from "@/features/questionbank/constants";
import type { Question } from "@/features/questionbank/types";
import { EXAM_STUDIO_TEXT } from "../constants";

interface KanbanRejectActionProps {
  question: Question;
  isDisabled: boolean;
}

/** Sends a pending question back to its author's drafts, with the reason they need to fix it. */
export const KanbanRejectAction = ({ question, isDisabled }: KanbanRejectActionProps): ReactElement => {
  const bankText = useAdminCopy(QUESTIONBANK_TEXT);
  const studioText = useAdminCopy(EXAM_STUDIO_TEXT);
  const { showToast } = useToast();
  const reject = useRejectQuestion();
  const [open, setOpen] = useState(false);

  const confirm = (reason: string): void =>
    reject.mutate(
      { id: question.id, reason },
      {
        onSuccess: () => {
          setOpen(false);
          showToast(bankText.REJECT_SUCCESS, { tone: "success" });
        },
        onError: (error) =>
          showToast(getUserFacingApiErrorMessage(error, studioText.ACTION_ERROR), { tone: "error" }),
      },
    );

  return (
    <>
      <Button
        size="sm"
        variant="danger"
        appearance="outline"
        disabled={isDisabled || reject.isPending}
        onClick={() => setOpen(true)}
      >
        {bankText.ROW_REJECT}
      </Button>
      {/* Mounted only while open, so every rejection starts from the default reason. */}
      {open && (
        <RejectQuestionModal
          open
          isSubmitting={reject.isPending}
          onClose={() => setOpen(false)}
          onConfirm={confirm}
        />
      )}
    </>
  );
};

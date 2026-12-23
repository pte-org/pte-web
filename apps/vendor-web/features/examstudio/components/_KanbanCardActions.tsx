"use client";

import { useState, type MouseEvent, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, ConfirmDialog, useToast } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useDeleteQuestion } from "@/features/questionbank/api";
import type { Question } from "@/features/questionbank/types";
import { EXAM_STUDIO_TEXT } from "../constants";
import { nextQuickStep, ownershipVerdict, type KanbanActor, type KanbanColumn } from "../kanbanTransitions";
import { KanbanRejectAction } from "./_KanbanRejectAction";

interface KanbanCardActionsProps {
  question: Question;
  actor: KanbanActor;
  /** This card's own move is in flight; other cards stay usable. */
  isMoving: boolean;
  onMove: (question: Question, target: KanbanColumn) => void;
}

// The card opens the question on a click, so a click on one of its buttons must not reach it.
const stop = (event: MouseEvent): void => event.stopPropagation();

/** One-click versions of the board's drags: the card's next lifecycle step, rejecting a pending one, and deleting a draft. */
export const KanbanCardActions = ({ question, actor, isMoving, onMove }: KanbanCardActionsProps): ReactElement | null => {
  const text = useAdminCopy(EXAM_STUDIO_TEXT);
  const { showToast } = useToast();
  const remove = useDeleteQuestion();
  const [confirming, setConfirming] = useState(false);
  const step = nextQuickStep(question, actor);
  // The server deletes only the author's own draft, so the button is not offered on anyone else's.
  const canDelete =
    question.status === "draft" &&
    question.canDeleteDraft === true &&
    ownershipVerdict("author", question.authorId, actor) === "allowed";
  // Rejecting is a review: the same people who may approve it, so never the author themselves.
  const canReject =
    question.status === "pending_approval" && ownershipVerdict("review", question.authorId, actor) === "allowed";
  if (!step && !canDelete && !canReject) return null;
  const stepLabel = { pending: text.SUBMIT_APPROVAL, approved: text.APPROVE, archived: text.QUICK_ARCHIVE, draft: "" }[
    step ?? "draft"
  ];

  const deleteDraft = (): void =>
    remove.mutate(question.id, {
      onSuccess: () => {
        setConfirming(false);
        showToast(text.QUICK_DELETE_DONE, { tone: "success" });
      },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, text.ACTION_ERROR), { tone: "error" }),
    });

  return (
    <div className="flex w-full gap-2" onClick={stop} onDragStart={(event) => event.preventDefault()}>
      {step && (
        <Button size="sm" isLoading={isMoving} disabled={isMoving} onClick={() => onMove(question, step)}>
          {stepLabel}
        </Button>
      )}
      {canReject && <KanbanRejectAction question={question} isDisabled={isMoving} />}
      {canDelete && (
        <Button size="sm" variant="danger" appearance="outline" onClick={() => setConfirming(true)}>
          {text.QUICK_DELETE}
        </Button>
      )}
      <ConfirmDialog
        open={confirming}
        title={text.QUICK_DELETE_TITLE}
        description={text.QUICK_DELETE_BODY}
        confirmLabel={text.QUICK_DELETE}
        cancelLabel={text.BULK_DELETE_CANCEL}
        tone="danger"
        isConfirming={remove.isPending}
        onConfirm={deleteDraft}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
};

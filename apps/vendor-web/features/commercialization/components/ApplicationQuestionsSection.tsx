"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type ApplicationQuestion } from "@pte/api-client";
import { Alert, Button, ConfirmDialog, DashboardCard, EmptyState, LoadingState, useToast } from "@pte/ui";
import {
  useApplicationQuestions,
  useDeleteApplicationQuestion,
  useMoveApplicationQuestion,
  useSaveApplicationQuestion,
} from "../applicationQuestionsApi";
import { useApplicationQuestionsCopy } from "../applicationQuestionsCopy";
import { draftFromQuestion, toQuestionRequest } from "../applicationQuestionForm";
import { ApplicationQuestionDrawer } from "./_ApplicationQuestionDrawer";
import { ApplicationQuestionRow } from "./_ApplicationQuestionRow";

type DrawerTarget = { question?: ApplicationQuestion } | null;

/** Platform settings card where the screening questions of the public organization application are managed. */
export const ApplicationQuestionsSection = (): ReactElement => {
  const text = useApplicationQuestionsCopy();
  const { showToast } = useToast();
  const { data: questions = [], isLoading, isError, refetch } = useApplicationQuestions();
  const save = useSaveApplicationQuestion();
  const move = useMoveApplicationQuestion();
  const remove = useDeleteApplicationQuestion();
  const [drawer, setDrawer] = useState<DrawerTarget>(null);
  const [pendingDelete, setPendingDelete] = useState<ApplicationQuestion | null>(null);
  const isBusy = save.isPending || move.isPending || remove.isPending;

  const fail = (error: unknown): void =>
    showToast(getUserFacingApiErrorMessage(error, text.ACTION_ERROR), { tone: "error" });

  const toggleActive = (question: ApplicationQuestion): void =>
    save.mutate(
      {
        publicId: question.publicId,
        payload: { ...toQuestionRequest(draftFromQuestion(question)), active: !question.active },
      },
      { onError: fail },
    );

  const confirmDelete = (): void => {
    if (!pendingDelete) return;
    remove.mutate(pendingDelete.publicId, {
      onSuccess: () => showToast(text.DELETED, { tone: "success" }),
      onError: fail,
      onSettled: () => setPendingDelete(null),
    });
  };

  return (
    <DashboardCard className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">{text.TITLE}</h2>
          <p className="max-w-2xl text-sm text-[var(--ink-secondary)]">{text.DESCRIPTION}</p>
        </div>
        <Button onClick={() => setDrawer({})}>{text.ADD}</Button>
      </div>
      {isLoading && <LoadingState label={text.LOADING} rows={3} />}
      {isError && (
        <Alert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{text.LOAD_ERROR}</span>
            <Button size="sm" variant="secondary" onClick={() => void refetch()}>
              {text.RETRY}
            </Button>
          </div>
        </Alert>
      )}
      {!isLoading && !isError && questions.length === 0 && <EmptyState title={text.EMPTY} />}
      {questions.length > 0 && (
        <ul className="divide-y divide-[var(--shell-border)]">
          {questions.map((question, index) => (
            <ApplicationQuestionRow
              key={question.publicId}
              text={text}
              question={question}
              isFirst={index === 0}
              isLast={index === questions.length - 1}
              isBusy={isBusy}
              onToggleActive={toggleActive}
              onEdit={(target) => setDrawer({ question: target })}
              onMove={(target, direction) =>
                move.mutate({ publicId: target.publicId, direction }, { onError: fail })
              }
              onDelete={setPendingDelete}
            />
          ))}
        </ul>
      )}
      {drawer && (
        <ApplicationQuestionDrawer text={text} question={drawer.question} onClose={() => setDrawer(null)} />
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        title={text.DELETE_TITLE}
        description={text.DELETE_DESCRIPTION}
        confirmLabel={text.DELETE}
        cancelLabel={text.CANCEL}
        tone="danger"
        isConfirming={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </DashboardCard>
  );
};

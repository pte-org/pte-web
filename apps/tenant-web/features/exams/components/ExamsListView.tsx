"use client";

import { Suspense, useState, type ReactElement } from "react";
import { Button, ErrorState, useLocale, useToast } from "@pte/ui";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { EXAMS_TEXT } from "../constants";
import { useCreateExamWorkflow, useSelectableTemplates, useSessions } from "../api";
import { SessionTable } from "./SessionTable";
import { CreateExamWizard } from "./CreateExamWizard";

export const ExamsListView = (): ReactElement => {
  const { t } = useLocale();
  const { showToast } = useToast();
  const { data: sessions, isLoading, isError, error, refetch } = useSessions();
  const create = useCreateExamWorkflow();
  const selectable = useSelectableTemplates();

  const [createOpen, setCreateOpen] = useState(false);

  const confirmCreate = (input: Parameters<typeof create.mutate>[0]): void => {
    create.mutate(input, {
      onSuccess: () => {
        setCreateOpen(false);
        showToast(
          t("tenant.createExam.CREATE_SUCCESS", EXAMS_TEXT.CREATE_SUCCESS).replace("{name}", input.name.trim()),
        );
      },
    });
  };


  return (
    <div className="flex flex-col gap-5">

      {isError && !sessions ? (
        <ErrorState
          title={EXAMS_TEXT.LOAD_ERROR}
          description={errorMessage(error) ?? undefined}
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              {EXAMS_TEXT.RETRY}
            </Button>
          }
        />
      ) : (
        // The table reads its grading filter from the address, which needs a Suspense boundary.
        <Suspense fallback={null}>
          <SessionTable
            sessions={sessions ?? []}
            isLoading={isLoading}
            toolbarActions={
              <Button onClick={() => setCreateOpen(true)}>
                + {t("tenant.createExam.TITLE", EXAMS_TEXT.ADD_EXAM)}
              </Button>
            }
          />
        </Suspense>
      )}

      <CreateExamWizard
        key={`${createOpen ? "createExamWizard-open" : "createExamWizard-closed"}-${selectable.defaultTemplate?.publicId ?? "no-template"}-${selectable.templates.length}`}
        open={createOpen}
        onClose={() => {
          create.reset();
          setCreateOpen(false);
        }}
        onSubmit={confirmCreate}
        activeTemplate={selectable.defaultTemplate}
        templates={selectable.templates}
        templateError={selectable.error}
        error={create.error}
        isSubmitting={create.isPending}
      />
    </div>
  );
};

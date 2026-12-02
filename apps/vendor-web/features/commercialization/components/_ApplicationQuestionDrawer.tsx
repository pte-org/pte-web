"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type ApplicationQuestion } from "@pte/api-client";
import { Alert, Button, Drawer, Input, Select, Textarea, useToast } from "@pte/ui";
import { useSaveApplicationQuestion } from "../applicationQuestionsApi";
import { ApplicationQuestionOptionsEditor } from "./_ApplicationQuestionOptionsEditor";
import type { ApplicationQuestionsText } from "../applicationQuestionsCopy";
import {
  EMPTY_QUESTION_DRAFT,
  emptyOptionDraft,
  QUESTION_PROMPT_MAX,
  QUESTION_TYPES,
  draftFromQuestion,
  toQuestionRequest,
  validateQuestionDraft,
  type QuestionDraft,
  type QuestionDraftErrors,
} from "../applicationQuestionForm";

interface ApplicationQuestionDrawerProps {
  text: ApplicationQuestionsText;
  /** The question being edited; absent when adding a new one. */
  question?: ApplicationQuestion;
  onClose: () => void;
}

/** Adds a question or edits one: both texts, the kind of answer, and whether it is required and shown. */
export const ApplicationQuestionDrawer = ({ text, question, onClose }: ApplicationQuestionDrawerProps): ReactElement => {
  const [draft, setDraft] = useState<QuestionDraft>(question ? draftFromQuestion(question) : EMPTY_QUESTION_DRAFT);
  const [errors, setErrors] = useState<QuestionDraftErrors>({});
  const save = useSaveApplicationQuestion();
  const { showToast } = useToast();
  const isNumber = draft.questionType === "NUMBER";

  const update = <K extends keyof QuestionDraft>(field: K, value: QuestionDraft[K]): void => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  // A new single-choice question starts with two blank options to fill in.
  const changeType = (type: QuestionDraft["questionType"]): void => {
    update("questionType", type);
    if (type === "SINGLE_CHOICE" && draft.options.length === 0) {
      update("options", [emptyOptionDraft(), emptyOptionDraft()]);
    }
  };

  const submit = (): void => {
    const found = validateQuestionDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    save.mutate(
      { publicId: question?.publicId, payload: toQuestionRequest(draft) },
      {
        onSuccess: () => {
          showToast(text.SAVED, { tone: "success" });
          onClose();
        },
      },
    );
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title={question ? text.DRAWER_EDIT_TITLE : text.DRAWER_ADD_TITLE}
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>
            {text.CANCEL}
          </Button>
          <Button onClick={submit} isLoading={save.isPending} loadingText={text.SAVING}>
            {text.SAVE}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {save.isError && <Alert tone="error">{getUserFacingApiErrorMessage(save.error, text.SAVE_ERROR)}</Alert>}
        <Textarea
          id="question-prompt-vi"
          label={text.PROMPT_VI}
          value={draft.promptVi}
          maxLength={QUESTION_PROMPT_MAX}
          onChange={(event) => update("promptVi", event.target.value)}
          error={errors.promptVi ? text[errors.promptVi] : undefined}
          required
        />
        <Textarea
          id="question-prompt-en"
          label={text.PROMPT_EN}
          value={draft.promptEn}
          maxLength={QUESTION_PROMPT_MAX}
          onChange={(event) => update("promptEn", event.target.value)}
          error={errors.promptEn ? text[errors.promptEn] : undefined}
          required
        />
        <Select
          id="question-type"
          label={text.TYPE}
          options={QUESTION_TYPES.map((type) => ({ value: type, label: text.TYPE_LABELS[type] }))}
          value={draft.questionType}
          helperText={draft.questionType === "YEAR" ? text.YEAR_HINT : undefined}
          onChange={(event) => changeType(event.target.value as QuestionDraft["questionType"])}
        />
        {draft.questionType === "SINGLE_CHOICE" && (
          <ApplicationQuestionOptionsEditor
            text={text}
            options={draft.options}
            error={errors.options}
            onChange={(options) => update("options", options)}
          />
        )}
        {isNumber && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="question-min"
              label={text.MIN}
              inputMode="numeric"
              value={draft.minValue}
              onChange={(event) => update("minValue", event.target.value)}
              error={errors.minValue ? text[errors.minValue] : undefined}
              helperText={text.RANGE_HINT}
            />
            <Input
              id="question-max"
              label={text.MAX}
              inputMode="numeric"
              value={draft.maxValue}
              onChange={(event) => update("maxValue", event.target.value)}
              error={errors.maxValue ? text[errors.maxValue] : undefined}
              helperText={text.RANGE_HINT}
            />
          </div>
        )}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={draft.required}
              onChange={(event) => update("required", event.target.checked)}
              className="h-4 w-4"
            />
            {text.REQUIRED_LABEL}
          </label>
          <label className="flex items-center gap-2 text-sm text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(event) => update("active", event.target.checked)}
              className="h-4 w-4"
            />
            {text.ACTIVE_LABEL}
          </label>
        </div>
      </div>
    </Drawer>
  );
};

"use client";

import type { ReactElement } from "react";
import type { ApplicationQuestion } from "@pte/api-client";
import { ActionMenu, Chip, PencilIcon, TrashIcon, useLocale } from "@pte/ui";
import type { ApplicationQuestionsText } from "../applicationQuestionsCopy";

interface ApplicationQuestionRowProps {
  text: ApplicationQuestionsText;
  question: ApplicationQuestion;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  onToggleActive: (question: ApplicationQuestion) => void;
  onEdit: (question: ApplicationQuestion) => void;
  onMove: (question: ApplicationQuestion, direction: "UP" | "DOWN") => void;
  onDelete: (question: ApplicationQuestion) => void;
}

/** One question: both texts, its kind and whether it is required, a switch to show or hide it, and its actions. */
export const ApplicationQuestionRow = ({
  text,
  question,
  isFirst,
  isLast,
  isBusy,
  onToggleActive,
  onEdit,
  onMove,
  onDelete,
}: ApplicationQuestionRowProps): ReactElement => {
  const { locale } = useLocale();
  const primary = locale === "vi" ? question.promptVi : question.promptEn;
  const secondary = locale === "vi" ? question.promptEn : question.promptVi;

  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 space-y-1.5">
        <p className="text-sm font-medium text-[var(--ink-primary)] [overflow-wrap:anywhere]">{primary}</p>
        <p className="text-xs text-[var(--ink-muted)] [overflow-wrap:anywhere]">{secondary}</p>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          <Chip tone="sky" size="sm">
            {text.TYPE_LABELS[question.questionType]}
          </Chip>
          <Chip tone={question.required ? "blush" : "neutral"} size="sm">
            {question.required ? text.REQUIRED : text.OPTIONAL}
          </Chip>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="text-xs text-[var(--ink-secondary)]">{question.active ? text.SHOWN : text.HIDDEN}</span>
        <button
          type="button"
          role="switch"
          aria-checked={question.active}
          aria-label={text.TOGGLE_LABEL}
          disabled={isBusy}
          onClick={() => onToggleActive(question)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-60 ${
            question.active ? "bg-[var(--mint-action)]" : "bg-[var(--control-border)]"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
              question.active ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <ActionMenu
          label={text.ROW_ACTIONS}
          items={[
            { label: text.EDIT, icon: PencilIcon, onSelect: () => onEdit(question) },
            { label: text.MOVE_UP, disabled: isFirst || isBusy, onSelect: () => onMove(question, "UP") },
            { label: text.MOVE_DOWN, disabled: isLast || isBusy, onSelect: () => onMove(question, "DOWN") },
            { separator: true, key: "before-delete" },
            { label: text.DELETE, icon: TrashIcon, danger: true, onSelect: () => onDelete(question) },
          ]}
        />
      </div>
    </li>
  );
};

"use client";

import type { DragEvent, ReactElement } from "react";
import type { ApplicationQuestion } from "@pte/api-client";
import {
  ActionMenu,
  ArrowDownIcon,
  ArrowUpIcon,
  Chip,
  GripVerticalIcon,
  PencilIcon,
  TrashIcon,
  cn,
  useLocale,
} from "@pte/ui";
import type { ApplicationQuestionsText } from "../applicationQuestionsCopy";

interface ApplicationQuestionRowProps {
  text: ApplicationQuestionsText;
  question: ApplicationQuestion;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  /** Where the question sits on the public form, counting from 1. */
  position: number;
  /** Another question is being dragged over this one. */
  isDropTarget: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
  onToggleActive: (question: ApplicationQuestion) => void;
  onEdit: (question: ApplicationQuestion) => void;
  onMove: (question: ApplicationQuestion, direction: "UP" | "DOWN") => void;
  onDelete: (question: ApplicationQuestion) => void;
}

const LANGUAGE_TAG = { en: "EN", vi: "VI" } as const;

/** One question: both texts, its kind and whether it is required, a switch to show or hide it, and its actions. */
export const ApplicationQuestionRow = ({
  text,
  question,
  isFirst,
  isLast,
  isBusy,
  position,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onToggleActive,
  onEdit,
  onMove,
  onDelete,
}: ApplicationQuestionRowProps): ReactElement => {
  const { locale } = useLocale();
  const primary = locale === "vi" ? question.promptVi : question.promptEn;
  const secondary = locale === "vi" ? question.promptEn : question.promptVi;
  const secondaryLanguage = locale === "vi" ? LANGUAGE_TAG.en : LANGUAGE_TAG.vi;

  const startDrag = (event: DragEvent<HTMLElement>): void => {
    const row = event.currentTarget.closest("li");
    if (row) event.dataTransfer.setDragImage(row, 16, 16);
    event.dataTransfer.effectAllowed = "move";
    onDragStart();
  };

  return (
    <li
      onDragOver={(event) => {
        event.preventDefault();
        onDragOver();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop();
      }}
      className={cn("flex gap-3 py-4 first:pt-0 last:pb-0", isDropTarget && "bg-[var(--sky-tint)]/50")}
    >
      <div className="flex shrink-0 items-start gap-1.5 pt-0.5">
        <span
          draggable={!isBusy}
          onDragStart={startDrag}
          onDragEnd={onDragEnd}
          aria-hidden="true"
          className="cursor-grab text-[var(--ink-muted)] active:cursor-grabbing"
        >
          <GripVerticalIcon className="h-4 w-4" />
        </span>
        <span className="w-5 text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
          {String(position).padStart(2, "0")}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 space-y-1.5">
        <p className="text-sm font-medium text-[var(--ink-primary)] [overflow-wrap:anywhere]">{primary}</p>
        <p className="text-xs text-[var(--ink-muted)] [overflow-wrap:anywhere]">
          <span className="mr-1.5 rounded bg-slate-100 px-1 py-px text-[10px] font-semibold text-slate-500">
            {secondaryLanguage}
          </span>
          {secondary}
        </p>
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
        {/* Most questions are on the form, so only the exception is spelled out. */}
        {!question.active && (
          <Chip tone="neutral" size="sm">
            {text.HIDDEN}
          </Chip>
        )}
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
            { label: text.MOVE_UP, icon: ArrowUpIcon, disabled: isFirst || isBusy, onSelect: () => onMove(question, "UP") },
            { label: text.MOVE_DOWN, icon: ArrowDownIcon, disabled: isLast || isBusy, onSelect: () => onMove(question, "DOWN") },
            { separator: true, key: "before-delete" },
            { label: text.DELETE, icon: TrashIcon, danger: true, onSelect: () => onDelete(question) },
          ]}
        />
      </div>
      </div>
    </li>
  );
};

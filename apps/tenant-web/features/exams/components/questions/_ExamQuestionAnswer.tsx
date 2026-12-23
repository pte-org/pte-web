"use client";

import type { ReactElement, ReactNode } from "react";
import type { ExamAnswerKeyItem, ExamAnswerKeyOption, ExamPreviewItem } from "@pte/api-client";
import { CheckIcon, cn, useLocale } from "@pte/ui";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";

interface ExamQuestionAnswerProps {
  item: ExamPreviewItem;
  /** Null while answers are hidden. */
  answer: ExamAnswerKeyItem | null;
}

interface OptionRow {
  orderIndex: number;
  text: string;
  correct: boolean;
}

const RE_ORDER = "RE_ORDER_PARAGRAPHS";
/** One key per gap; the keys of other typed questions are alternatives. */
const TYPE_IN = "FILL_IN_THE_BLANKS_TYPE_IN";
const LABEL_CLASS =
  "text-xs font-semibold uppercase tracking-wide text-[var(--ink-secondary)]";

const Block = ({ label, children }: { label: string; children: ReactNode }): ReactElement => (
  <div className="flex flex-col gap-2">
    <span className={LABEL_CLASS}>{label}</span>
    {children}
  </div>
);

const OptionList = ({ options, numbered }: { options: OptionRow[]; numbered: boolean }): ReactElement => {
  const text = useExamQuestionText();
  return (
    <ol className="flex flex-col gap-2">
      {options.map((option, index) => (
        <li
          key={option.orderIndex}
          className={cn(
            "flex items-start gap-2 rounded-md border px-3 py-2 text-sm text-[var(--ink-primary)]",
            option.correct
              ? "border-[var(--mint-action)] bg-[var(--mint-tint)]"
              : "border-[var(--shell-border)] bg-[var(--surface-subtle)]",
          )}
        >
          {numbered && (
            <span className="font-semibold text-[var(--ink-secondary)]">{index + 1}.</span>
          )}
          <span className="min-w-0 flex-1">{option.text}</span>
          {option.correct && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--mint-action)]">
              <CheckIcon className="h-4 w-4" />
              {text("correct")}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
};

/** Options that belong to gaps, one line per gap, then the words no gap takes. */
const GapOptions = ({ options }: { options: ExamAnswerKeyOption[] }): ReactElement => {
  const text = useExamQuestionText();
  const gaps = [...new Set(options.flatMap((option) => option.gapIndex ?? []))].sort((a, b) => a - b);
  const unused = options.filter((option) => option.gapIndex === null);
  return (
    <ul className="flex flex-col gap-2 text-sm text-[var(--ink-primary)]">
      {gaps.map((gap) => (
        <li key={gap} className="flex flex-wrap items-center gap-2">
          <span className="w-28 shrink-0 text-xs text-[var(--ink-secondary)]">
            {text("gap", { number: gap + 1 })}
          </span>
          {options
            .filter((option) => option.gapIndex === gap)
            .map((option) => (
              <span
                key={option.orderIndex}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5",
                  option.correct
                    ? "border-[var(--mint-action)] bg-[var(--mint-tint)] font-semibold text-[var(--mint-action)]"
                    : "border-[var(--shell-border)]",
                )}
              >
                {option.correct && <CheckIcon className="h-3.5 w-3.5" />}
                {option.text}
              </span>
            ))}
        </li>
      ))}
      {unused.length > 0 && (
        <li className="text-[var(--ink-secondary)]">
          <span className="text-xs">{text("distractors")}: </span>
          {unused.map((option) => option.text).join(", ")}
        </li>
      )}
    </ul>
  );
};

/** The choices of a question and, once asked for, its key and model answer. */
export const ExamQuestionAnswer = ({ item, answer }: ExamQuestionAnswerProps): ReactElement => {
  const { t } = useLocale();
  const text = useExamQuestionText();
  const isReorder = item.taskType === RE_ORDER;
  const optionsLabel = t("tenant.examQuestions.options", "Options");
  // With a contradictory key nobody can say the scored order is the correct one.
  const orderLabel = text(item.issues?.includes("KEY_CONFLICT") ? "scoredOrder" : "correctOrder");
  const hasGapOptions = answer?.options.some((option) => option.gapIndex !== null) ?? false;
  const options: OptionRow[] = (answer?.options ?? item.options)
    .map((option) => ({
      orderIndex: option.orderIndex,
      text: option.text,
      correct: "correct" in option && option.correct,
    }))
    .sort((left, right) => left.orderIndex - right.orderIndex);
  const hasKey =
    answer !== null &&
    (options.length > 0 || answer.correctAnswers.length > 0 || answer.wordPositions.length > 0);

  return (
    <>
      {options.length > 0 && (
        <Block label={answer && isReorder ? orderLabel : optionsLabel}>
          {answer && hasGapOptions ? (
            <GapOptions options={answer.options} />
          ) : (
            <OptionList options={options} numbered={Boolean(answer) && isReorder} />
          )}
        </Block>
      )}
      {answer && answer.correctAnswers.length > 0 && (
        <Block label={text("correctAnswer")}>
          <p className="whitespace-pre-wrap text-sm font-semibold text-[var(--mint-action)]">
            {item.taskType === TYPE_IN
              ? answer.correctAnswers.map((value, index) => `${index + 1}. ${value}`).join("   ")
              : answer.correctAnswers.join(" / ")}
          </p>
        </Block>
      )}
      {answer?.referenceAnswer && (
        <Block label={text("reference")}>
          <p className="whitespace-pre-wrap rounded-md bg-[var(--surface-subtle)] p-3 text-sm leading-6 text-[var(--ink-primary)]">
            {answer.referenceAnswer}
          </p>
        </Block>
      )}
      {answer && !hasKey && !answer.referenceAnswer && !item.issues?.includes("NO_ANSWER") && (
        <p className="text-sm text-[var(--ink-secondary)]">{text("noFixedAnswer")}</p>
      )}
    </>
  );
};

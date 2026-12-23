"use client";

import { Fragment, type ReactElement } from "react";
import type { ExamAnswerKeyItem } from "@pte/api-client";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";
import { splitAtGaps } from "../../utils/examQuestions";

interface ExamQuestionPromptProps {
  prompt: string;
  /** Null while answers are hidden. */
  answer: ExamAnswerKeyItem | null;
}

const PROMPT_CLASS = "whitespace-pre-wrap text-sm leading-7 text-[var(--ink-primary)]";
const ANSWER_MARK_CLASS =
  "rounded bg-[var(--mint-tint)] px-1.5 py-0.5 font-semibold text-[var(--mint-action)]";
const WRONG_WORD_CLASS =
  "rounded bg-[var(--blush-tint)] px-1 font-semibold text-[var(--blush-action)]";

/** The key of each gap: the correct option that belongs to it, or the typed key at its position. */
const gapAnswer = (answer: ExamAnswerKeyItem, gap: number): string | undefined =>
  answer.options.find((option) => option.correct && option.gapIndex === gap)?.text ??
  answer.correctAnswers[gap];

/** The question text; with the key shown, gaps are filled in and wrong words are marked. */
export const ExamQuestionPrompt = ({ prompt, answer }: ExamQuestionPromptProps): ReactElement => {
  const text = useExamQuestionText();
  const parts = splitAtGaps(prompt);

  if (parts.length > 1) {
    return (
      <p className={PROMPT_CLASS}>
        {parts.map((part, index) => (
          <Fragment key={index}>
            {part}
            {index < parts.length - 1 &&
              (answer ? (
                <mark className={gapAnswer(answer, index) ? ANSWER_MARK_CLASS : WRONG_WORD_CLASS}>
                  {gapAnswer(answer, index) ?? text("gapEmpty")}
                </mark>
              ) : (
                <span className="rounded border border-dashed border-[var(--control-border)] px-3 text-xs text-[var(--ink-muted)]">
                  {index + 1}
                </span>
              ))}
          </Fragment>
        ))}
      </p>
    );
  }

  if (answer && answer.wordPositions.length > 0) {
    const wrong = new Set(answer.wordPositions);
    // Positions count words split on whitespace, exactly as the exam app shows them.
    const words = prompt.trim().split(/\s+/);
    return (
      <div className="flex flex-col gap-1">
        <p className={PROMPT_CLASS}>
          {words.map((word, index) => (
            <Fragment key={index}>
              {wrong.has(index) ? <mark className={WRONG_WORD_CLASS}>{word}</mark> : word}{" "}
            </Fragment>
          ))}
        </p>
        <p className="text-xs text-[var(--ink-secondary)]">{text("wrongWords")}</p>
      </div>
    );
  }

  return <p className={PROMPT_CLASS}>{prompt}</p>;
};

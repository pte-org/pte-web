"use client";

import type { ReactElement } from "react";
import type { ExamAnswerKeyItem, ExamPreviewItem } from "@pte/api-client";
import { AlertTriangleIcon, Badge, ChevronDownIcon, Chip, cn, useLocale } from "@pte/ui";
import { cefrTone } from "@/lib/chipTones";
import { SKILL_TONES } from "../../constants/attemptReviews";
import { useExamQuestionText } from "../../hooks/useExamQuestionText";
import { issuesOf, questionSummary } from "../../utils/examQuestions";
import { ExamQuestionAnswer } from "./_ExamQuestionAnswer";
import { ExamQuestionPrompt } from "./_ExamQuestionPrompt";

interface ExamQuestionCardProps {
  item: ExamPreviewItem;
  answer: ExamAnswerKeyItem | null;
  expanded: boolean;
  onToggle: () => void;
  reported: boolean;
  /** Omitted when the viewer cannot report this question. */
  onReport?: () => void;
}

const wordLimit = (min: number | null, max: number | null): string | null => {
  if (min !== null && max !== null) return `${min}–${max}`;
  if (min !== null) return `≥ ${min}`;
  return max !== null ? `≤ ${max}` : null;
};

const QuestionFacts = ({ item }: { item: ExamPreviewItem }): ReactElement | null => {
  const { t } = useLocale();
  const text = useExamQuestionText();
  const words = wordLimit(item.minWordCount, item.maxWordCount);
  const facts = [
    item.prepSeconds > 0 && text("prepTime", { count: item.prepSeconds }),
    item.responseSeconds > 0 && text("responseTime", { count: item.responseSeconds }),
    words && t("tenant.examQuestions.wordCount", "{value} words", { value: words }),
  ].filter(Boolean);
  return facts.length > 0 ? (
    <p className="text-xs text-[var(--ink-secondary)]">{facts.join(" · ")}</p>
  ) : null;
};

const QuestionMedia = ({ item }: { item: ExamPreviewItem }): ReactElement => {
  const { t } = useLocale();
  return (
    <>
      {item.imageUrl && (
        // The image is an exam prompt asset, not decorative content.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt={t("tenant.examQuestions.imageAlt", "Question prompt image")}
          className="max-h-96 w-auto max-w-full self-start rounded-md border border-[var(--shell-border)] object-contain"
        />
      )}
      {item.audioUrl && (
        <audio
          controls
          preload="none"
          src={item.audioUrl}
          aria-label={t("tenant.examQuestions.audio", "Audio prompt")}
          className="w-full"
        />
      )}
    </>
  );
};

const IssueNotice = ({ item }: { item: ExamPreviewItem }): ReactElement | null => {
  const text = useExamQuestionText();
  const issues = issuesOf(item);
  if (issues.length === 0) return null;
  return (
    <div className="flex gap-2 rounded-md bg-[var(--blush-tint)] px-3 py-2 text-sm text-[var(--blush-action)]">
      <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <span className="font-semibold">{text("issueTitle")}: </span>
        {issues.map((issue) => text(`issue_${issue}`)).join("; ")}
      </p>
    </div>
  );
};

/** One question: a line to scan while collapsed, everything needed to judge it once opened. */
export const ExamQuestionCard = ({
  item,
  answer,
  expanded,
  onToggle,
  reported,
  onReport,
}: ExamQuestionCardProps): ReactElement => {
  const { t } = useLocale();
  const text = useExamQuestionText();
  const bodyId = `exam-question-${item.orderIndex}`;
  const reportLabel = reported
    ? t("tenant.examQuestions.reported", "Reported")
    : t("tenant.examQuestions.report", "Report a question issue");

  return (
    <article className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)]">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={bodyId}
        onClick={onToggle}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-4 py-3 text-left transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
      >
        <span className="w-9 shrink-0 text-sm font-semibold tabular-nums text-[var(--ink-secondary)]">
          #{item.orderIndex + 1}
        </span>
        <span
          className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", SKILL_TONES[item.section])}
        >
          {item.taskTypeDisplayName || item.taskType}
        </span>
        <Chip tone={cefrTone(item.cefrLevel)} size="sm">
          {item.cefrLevel ?? text("unclassified")}
        </Chip>
        <span className="order-last min-w-0 basis-full truncate text-sm text-[var(--ink-secondary)] lg:order-none lg:flex-1 lg:basis-0">
          {!expanded && questionSummary(item)}
        </span>
        {issuesOf(item).length > 0 && <Badge variant="danger">{text("statIssues")}</Badge>}
        {reported && <Badge variant="warning">{text("statReported")}</Badge>}
        <ChevronDownIcon
          className={cn(
            "ml-auto h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform",
            expanded && "-rotate-180",
          )}
        />
      </button>

      {expanded && (
        <div
          id={bodyId}
          className="flex flex-col gap-4 border-t border-[var(--shell-border)] px-4 py-4"
        >
          <IssueNotice item={item} />
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              {item.title && (
                <h4 className="text-base font-semibold text-[var(--ink-primary)]">{item.title}</h4>
              )}
              <QuestionFacts item={item} />
            </div>
            {onReport && (
              <button
                type="button"
                onClick={onReport}
                disabled={reported}
                className="rounded-md border border-[var(--blush-action)] px-2.5 py-1 text-xs font-semibold text-[var(--blush-action)] transition-colors hover:bg-[var(--blush-tint)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reportLabel}
              </button>
            )}
          </div>
          <QuestionMedia item={item} />
          {item.promptText && <ExamQuestionPrompt prompt={item.promptText} answer={answer} />}
          <ExamQuestionAnswer item={item} answer={answer} />
        </div>
      )}
    </article>
  );
};

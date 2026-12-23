import type { ReactElement, ReactNode } from "react";
import type { QuestionGenerationLiveCheck } from "@pte/api-client";
import type { AssemblyText } from "../assemblyConstants";
import { REVIEW_CHECK_LABELS } from "../liveConstants";
import { humanizeKey } from "../utils/draftFields";
import {
  isShownCriterion,
  reviewChecklist,
  reviewRequirements,
  type ReviewCheck,
  type ReviewSummary,
} from "../utils/reviewSummary";

/** One review as the step detail shows it: the round it was written in, what it said, and its live checks. */
export interface ReviewColumn {
  round: number;
  review: ReviewSummary;
  checks: readonly QuestionGenerationLiveCheck[];
}

interface Criterion {
  label: string;
  check: ReviewCheck;
}

/** The criteria a review answered that the screen shows, by key, in the order it answered them. */
function criteriaOf(column: ReviewColumn, locale: "vi" | "en"): Map<string, Criterion> {
  const labels = REVIEW_CHECK_LABELS[locale];
  const requirements = new Map(reviewRequirements(column.checks).map((line) => [line.key, line.text]));
  const listed = reviewChecklist(column.checks);
  return new Map(column.review.checks
    .filter((check) => isShownCriterion(check.key, listed))
    .map((check) => [check.key, {
      label: requirements.get(check.key) ?? labels[check.key] ?? humanizeKey(check.key),
      check,
    }]));
}

/** What a review said about one criterion: its mark and its note. */
export const CriterionResult = ({ check, text }: { check: ReviewCheck; text: AssemblyText }): ReactElement => (
  <span className={!check.applicable ? "text-[var(--ink-muted)]" : check.ok === false ? "text-rose-700" : "text-emerald-700"}>
    {!check.applicable ? "⊘" : check.ok === null ? text.checking : check.ok ? "✓" : "✕"} {check.note}
  </span>
);

/** The rows of one review on its own: the criterion, then what the review said. */
export function reviewRows(column: ReviewColumn, locale: "vi" | "en", text: AssemblyText): [string, ReactNode][] {
  const rows: [string, ReactNode][] = [...criteriaOf(column, locale).entries()].map(([key, criterion]) => [
    criterion.label,
    <CriterionResult key={key} check={criterion.check} text={text} />,
  ]);
  return column.review.fixSuggestion ? [...rows, [text.verdictFix, column.review.fixSuggestion]] : rows;
}

const HEADING = "text-xs font-medium uppercase tracking-wide text-[var(--ink-secondary)]";
const CELL = "min-w-0 whitespace-pre-wrap break-words";

interface ReviewCompareProps {
  past: ReviewColumn;
  /** The review of the round written again; null until it begins. */
  current: ReviewColumn | null;
  locale: "vi" | "en";
  text: AssemblyText;
}

/**
 * The review that sent the draft back beside the one of the round written again: one row per criterion, its name
 * first, then what each review said, so the person sees what changed. A criterion only one review answered leaves
 * the other cell empty.
 */
export const ReviewCompare = ({ past, current, locale, text }: ReviewCompareProps): ReactElement => {
  const before = criteriaOf(past, locale);
  const after = current ? criteriaOf(current, locale) : new Map<string, Criterion>();
  const keys = [...new Set([...before.keys(), ...after.keys()])];
  const roundLabel = (round: number): string => text.round.replace("{n}", String(round));
  const fixes = [past.review.fixSuggestion, current?.review.fixSuggestion ?? null];
  return (
    <div className={current ? "grid grid-cols-[minmax(8rem,14rem)_1fr_1fr] gap-x-5 gap-y-1" : "grid grid-cols-[minmax(8rem,14rem)_1fr] gap-x-5 gap-y-1"}>
      <span />
      <span className={HEADING}>{text.pastReview.replace("{n}", roundLabel(past.round))}</span>
      {current && <span className={HEADING}>{text.currentReview.replace("{n}", roundLabel(current.round))}</span>}
      {keys.map((key) => {
        const was = before.get(key);
        const is = after.get(key);
        return (
          <div key={key} className="contents">
            <span className="break-words text-[var(--ink-muted)]">{is?.label ?? was?.label}</span>
            <span className={CELL}>{was ? <CriterionResult check={was.check} text={text} /> : "—"}</span>
            {current && <span className={CELL}>{is ? <CriterionResult check={is.check} text={text} /> : "—"}</span>}
          </div>
        );
      })}
      {fixes.some(Boolean) && (
        <div className="contents">
          <span className="text-[var(--ink-muted)]">{text.verdictFix}</span>
          <span className={CELL}>{fixes[0] ?? "—"}</span>
          {current && <span className={CELL}>{fixes[1] ?? "—"}</span>}
        </div>
      )}
    </div>
  );
};

import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import type {
  QuestionGenerationCheckStep,
  QuestionGenerationLiveCheck,
  QuestionGenerationLiveItem,
} from "@pte/api-client";
import type { AssemblyText } from "../assemblyConstants";
import { CHECK_COPY, detailValue } from "../liveCheckCopy";
import { DRAFT_FIELD_LABELS, LANE_LABELS, REVIEW_CHECK_LABELS } from "../liveConstants";
import { humanizeKey } from "../utils/draftFields";
import type { StepId, StepView } from "../replay";
import {
  isShownCriterion,
  requirementKeyOf,
  reviewChecklist,
  reviewRequirements,
  type ReviewSummary,
} from "../utils/reviewSummary";

/** Detail key of a section an editor wrote in the writer prompt: "section.<title>". */
const SECTION_PREFIX = "section.";

export interface StepDetailProps {
  step: StepView;
  live: QuestionGenerationLiveItem | undefined;
  review: ReviewSummary;
  locale: "vi" | "en";
  text: AssemblyText;
  /** Labels of the pieces already on the exam screen. */
  placedLabels: string[];
  saved: { href: string; label: string } | null;
  /** The media is a chart or picture (else audio). */
  imageMedia: boolean;
  /** The review of an earlier round, shown on the review step until the new round reaches its own. */
  pastReview?: { round: number; review: ReviewSummary; checks: QuestionGenerationLiveCheck[] } | null;
  onClose?: () => void;
}

/** The checks of the live feed each step reports, in the order they run. */
const STEP_CHECKS: Partial<Record<StepId, readonly QuestionGenerationCheckStep[]>> = {
  prompt: ["PROMPT"],
  write: ["WRITE"],
  validate: ["JSON", "RULES", "DUPLICATE"],
  review: ["REVIEW_PROMPT", "REVIEW_WRITE", "REVIEW_VERDICT"],
};

type Row = [label: string, value: ReactNode];

function rowsOf({
  step,
  live,
  reviewChecks,
  review,
  locale,
  text,
  placedLabels,
  saved,
  imageMedia,
}: StepDetailProps & { reviewChecks: readonly QuestionGenerationLiveCheck[] }): Row[] {
  const copy = CHECK_COPY[locale];
  const steps = STEP_CHECKS[step.id];
  if (step.id === "review") {
    const labels = REVIEW_CHECK_LABELS[locale];
    const requirements = new Map(reviewRequirements(reviewChecks).map((line) => [line.key, line.text]));
    const listed = reviewChecklist(reviewChecks);
    const criteria: Row[] = review.checks.filter((check) => isShownCriterion(check.key, listed)).map((check) => [
      requirements.get(check.key) ?? labels[check.key] ?? humanizeKey(check.key),
      <span key={check.key}
        className={!check.applicable ? "text-[var(--ink-muted)]" : check.ok === false ? "text-rose-700" : "text-emerald-700"}>
        {!check.applicable ? "⊘" : check.ok === null ? text.checking : check.ok ? "✓" : "✕"} {check.note}
      </span>,
    ]);
    return review.fixSuggestion ? [...criteria, [text.verdictFix, review.fixSuggestion]] : criteria;
  }
  if (steps) {
    const label = (key: string): string => {
      const requirement = requirementKeyOf(key);
      if (requirement) return `${text.requirementLabel} ${requirement.replace(/^req-/, "")}`;
      // A section an editor wrote in the writer prompt is named by its own title.
      if (key.startsWith(SECTION_PREFIX)) return key.slice(SECTION_PREFIX.length);
      return copy.details[key] ?? DRAFT_FIELD_LABELS[locale][key] ?? humanizeKey(key);
    };
    return (live?.checks ?? [])
      .filter((check) => steps.includes(check.step))
      .flatMap((check): Row[] => [
        [
          copy.steps[check.step],
          check.status === "PASSED" ? "✓" : check.status === "FAILED" ? "✕" : text.checking,
        ],
        ...(check.details ?? []).map((detail): Row => [
          label(detail.key),
          detailValue(detail, copy),
        ]),
      ]);
  }
  if (step.id === "media") {
    const lane = imageMedia ? LANE_LABELS[locale].IMAGE : LANE_LABELS[locale].AUDIO;
    return [[lane, step.status === "done" ? "✓" : text.checking]];
  }
  if (step.id === "assemble") return [[text.placedPieces, placedLabels.join(", ") || "—"]];
  return saved
    ? [
        [
          text.stepSave,
          <Link key="open" className="text-[var(--action)] underline" href={saved.href}>
            {saved.label}
          </Link>,
        ],
      ]
    : [];
}

const RowList = ({ rows }: { rows: readonly Row[] }): ReactElement => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
    {rows.map(([label, value], index) => (
      <div key={index} className="contents">
        {/* Long criteria and reviewer notes wrap: the person reads them in full. */}
        <dt className="max-w-xs break-words text-[var(--ink-muted)]">{label}</dt>
        <dd className="m-0 min-w-0 whitespace-pre-wrap break-words">{value}</dd>
      </div>
    ))}
  </dl>
);

/** What one step did, opened from the step bar: its checks and their findings, the reviewer's criteria, or the save. */
export const LiveStepDetail = (props: StepDetailProps): ReactElement => {
  const { step, text, onClose, live } = props;
  // The review that sent the draft back stays until the new round's review is over, also while it is written.
  const past = step.id === "review" ? props.pastReview ?? null : null;
  const pastRows = past ? rowsOf({ ...props, review: past.review, reviewChecks: past.checks }) : [];
  const rows = step.status === "waiting" ? [] : rowsOf({ ...props, reviewChecks: live?.checks ?? [] });
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-[13px]">
      <div className="mb-2 flex items-center gap-2">
        {step.status === "waiting" && !past && (
          <span className="text-[var(--ink-muted)]">{text.notReached}</span>
        )}
        {past && (
          <span className="font-medium text-[var(--ink-secondary)]">
            {text.pastReview.replace("{n}", text.round.replace("{n}", String(past.round)))}
          </span>
        )}
        {step.flagged && <span className="text-orange-700">⚑ {text.sentBack}</span>}
        <button type="button" onClick={onClose} className="ml-auto text-xs text-[var(--action)]">
          {text.closeDetail} ✕
        </button>
      </div>
      {past && <RowList rows={pastRows} />}
      {past && rows.length > 0 && (
        <div className="mb-2 mt-3 font-medium text-[var(--ink-secondary)]">
          {text.currentReview.replace("{n}", text.round.replace("{n}", String(step.round ?? "")))}
        </div>
      )}
      <RowList rows={rows} />
    </div>
  );
};

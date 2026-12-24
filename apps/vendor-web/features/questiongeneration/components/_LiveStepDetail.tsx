import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import type {
  QuestionGenerationCheckStep,
  QuestionGenerationLiveCheck,
  QuestionGenerationLiveItem,
} from "@pte/api-client";
import type { AssemblyText } from "../assemblyConstants";
import { CHECK_COPY, detailValue } from "../liveCheckCopy";
import { DRAFT_FIELD_LABELS, LANE_LABELS } from "../liveConstants";
import { humanizeKey } from "../utils/draftFields";
import type { StepId, StepView } from "../replay";
import { requirementKeyOf, type ReviewSummary } from "../utils/reviewSummary";
import { ReviewCompare, reviewRows } from "./_ReviewCompare";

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

/** The opening of the reviewer prompt, from the review prompt check of a review; null when it has none. */
const reviewerIntro = (checks: readonly QuestionGenerationLiveCheck[]): string | null =>
  checks.find((check) => check.step === "REVIEW_PROMPT")?.details?.find((detail) => detail.key === "intro")?.text || null;

/** Details of the prompt check that tell how the topic hint was read; the prompt step says them as one sentence. */
const TOPIC_READING_KEYS: readonly string[] = ["topicUnclear", "topicRelated"];

/**
 * The topic hint was not taken as given: it was read as a subject it suggests, or had no meaning and a topic was
 * chosen. The hint is read before the writer begins and reported on the prompt check (an older server reported it on
 * the JSON check), so the prompt step says it before the draft is written. Null when the hint was taken as given.
 */
function topicReading(checks: readonly QuestionGenerationLiveCheck[], text: AssemblyText): [key: string, line: string] | null {
  const detailOf = (step: QuestionGenerationCheckStep, key: string): string | null =>
    checks.find((check) => check.step === step)?.details?.find((detail) => detail.key === key)?.text ?? null;
  const hint = detailOf("PROMPT", "topicHint");
  if (!hint) return null;
  for (const key of ["topicUnclear", "topicRelated"] as const) {
    const topic = detailOf("PROMPT", key) ?? detailOf("JSON", key);
    if (topic) return [key, text[key].replace("{hint}", hint).replace("{topic}", topic)];
  }
  return null;
}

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
  if (step.id === "review") return reviewRows({ round: step.round ?? 0, review, checks: reviewChecks }, locale, text);
  if (steps) {
    const label = (key: string): string => {
      const requirement = requirementKeyOf(key);
      if (requirement) return `${text.requirementLabel} ${requirement.replace(/^req-/, "")}`;
      // A section an editor wrote in the writer prompt is named by its own title.
      if (key.startsWith(SECTION_PREFIX)) return key.slice(SECTION_PREFIX.length);
      return copy.details[key] ?? DRAFT_FIELD_LABELS[locale][key] ?? humanizeKey(key);
    };
    // How the topic was read is said once, as a sentence under the topic asked for, not as its bare topic as well.
    const reading = step.id === "prompt" ? topicReading(live?.checks ?? [], text) : null;
    return (live?.checks ?? [])
      .filter((check) => steps.includes(check.step))
      .flatMap((check): Row[] => [
        [
          copy.steps[check.step],
          check.status === "PASSED" ? "✓" : check.status === "FAILED" ? "✕" : text.checking,
        ],
        ...(check.details ?? [])
          .filter((detail) => step.id !== "prompt" || !TOPIC_READING_KEYS.includes(detail.key))
          .flatMap((detail): Row[] => {
            const row: Row = [label(detail.key), detailValue(detail, copy)];
            return reading && detail.key === "topicHint" ? [row, [copy.details[reading[0]] ?? "", reading[1]]] : [row];
          }),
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
  const rows = step.status === "waiting" || past ? [] : rowsOf({ ...props, reviewChecks: live?.checks ?? [] });
  // Beside the earlier review, the new round's own once it has begun.
  const current = past && step.status !== "waiting"
    ? { round: step.round ?? past.round + 1, review: props.review, checks: live?.checks ?? [] }
    : null;
  // The opening an editor wrote for the reviewer (its role), as the review prompt carries it: shown above the criteria.
  const intro = step.id === "review"
    ? reviewerIntro(step.status === "waiting" ? [] : live?.checks ?? []) ?? reviewerIntro(past?.checks ?? [])
    : null;
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-4 py-3 text-[13px]">
      <div className="mb-2 flex items-center gap-2">
        {step.status === "waiting" && !past && (
          <span className="text-[var(--ink-muted)]">{text.notReached}</span>
        )}
        {step.flagged && <span className="text-orange-700">⚑ {text.sentBack}</span>}
        <button type="button" onClick={onClose} className="ml-auto text-xs text-[var(--action)]">
          {text.closeDetail} ✕
        </button>
      </div>
      {intro && (
        <div className="mb-2">
          <RowList rows={[[CHECK_COPY[props.locale].details.intro ?? "", intro]]} />
        </div>
      )}
      {past ? (
        <ReviewCompare past={past} current={current} locale={props.locale} text={text} />
      ) : (
        <RowList rows={rows} />
      )}
    </div>
  );
};

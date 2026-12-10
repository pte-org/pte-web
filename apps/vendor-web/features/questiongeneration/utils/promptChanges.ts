import type {
  PromptTraceResponse,
  QuestionGenerationLiveCheck,
  TracedLineVerdict,
} from "@pte/api-client";
import type { ReviewSummary } from "./reviewSummary";

/** One prompt line added since the version before, with what the reviewer said about it (advisory, AI-assessed). */
export interface PromptChangeLine {
  id: string;
  source: "WRITER" | "SHARED" | "REVIEWER";
  text: string;
  verdict: TracedLineVerdict;
  note: string | null;
}

export interface PromptChanges {
  added: PromptChangeLine[];
  removed: string[];
}

const CHANGE_PREFIX = "change.";
const REMOVED_PREFIX = "removed.";

const sourceOf = (value: string): PromptChangeLine["source"] =>
  value === "SHARED" || value === "REVIEWER" ? value : "WRITER";

/**
 * The prompt changes of a question being made: the lines come with the review prompt (before the reviewer answers),
 * a writer line takes its verdict from the reviewer's `requirements` list and an added criterion from its own check.
 */
export function livePromptChanges(
  checks: readonly QuestionGenerationLiveCheck[],
  review: ReviewSummary,
): PromptChanges {
  const details = checks.find((check) => check.step === "REVIEW_PROMPT")?.details ?? [];
  const answers = new Map((review.requirements ?? []).map((entry) => [entry.id, entry]));
  const added = details.filter((detail) => detail.key.startsWith(CHANGE_PREFIX) && detail.text).map((detail): PromptChangeLine => {
    const id = detail.key.slice(CHANGE_PREFIX.length);
    const [rawSource = "", ...rest] = (detail.text ?? "").split("|");
    const source = sourceOf(rawSource);
    if (source === "REVIEWER") {
      const check = review.checks.find((entry) => entry.key === id);
      const verdict: TracedLineVerdict = !check || check.ok === null ? "notReported"
        : !check.applicable ? "notApplicable" : check.ok ? "met" : "notMet";
      return { id, source, text: rest.join("|"), verdict, note: check?.note || null };
    }
    const said = answers.get(id);
    return { id, source, text: rest.join("|"), verdict: said?.verdict ?? "notReported", note: said?.note ?? null };
  });
  const removed = details.filter((detail) => detail.key.startsWith(REMOVED_PREFIX) && detail.text)
    .map((detail) => detail.text ?? "");
  return { added, removed };
}

/** The prompt changes stored with a saved question; empty for a question made before they were recorded. */
export function savedPromptChanges(trace: PromptTraceResponse | null | undefined): PromptChanges {
  if (!trace) return { added: [], removed: [] };
  return {
    added: trace.added.map((line) => ({ ...line, note: line.note ?? null })),
    removed: trace.removed,
  };
}

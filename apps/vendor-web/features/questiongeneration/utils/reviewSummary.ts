import type { QuestionGenerationLiveCheck } from "@pte/api-client";

export type ReviewVerdict = "PASS" | "FAIL";

export interface ReviewCheck {
  key: string;
  /** Null while the reviewer has not said yet. */
  ok: boolean | null;
  note: string;
  estimated: string | null;
  /** False for a checklist line the reviewer could not judge (empty or meaningless): it neither passes nor fails. */
  applicable: boolean;
}

export interface ReviewSummary {
  verdict: ReviewVerdict | null;
  checks: ReviewCheck[];
  fixSuggestion: string | null;
}

/** One requirement line of the task prompt, answered by the reviewer as a check under `key`. */
export interface ReviewRequirement {
  key: string;
  text: string;
}


const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;

const REQUIREMENT_PREFIX = "requirement.";

const promptDetails = (checks: readonly QuestionGenerationLiveCheck[], step: "PROMPT" | "REVIEW_PROMPT") =>
  checks.find((check) => check.step === step)?.details ?? [];

const reviewPromptDetails = (checks: readonly QuestionGenerationLiveCheck[]) => promptDetails(checks, "REVIEW_PROMPT");

/** A detail key that carries a requirement line, or null. */
export const requirementKeyOf = (detailKey: string): string | null =>
  detailKey.startsWith(REQUIREMENT_PREFIX) ? detailKey.slice(REQUIREMENT_PREFIX.length) : null;

/** The criteria the reviewer was asked to answer, sent before it answers (absent from an older server). */
export function reviewChecklist(checks: readonly QuestionGenerationLiveCheck[]): string[] {
  const listed = reviewPromptDetails(checks).find((detail) => detail.key === "checklist")?.text;
  return listed ? listed.split(",").map((key) => key.trim()).filter((key) => key.length > 0) : [];
}

/** A requirement line of the writer prompt: the pipeline checks it, but it is not a criterion of the reviewer prompt. */
const WRITER_REQUIREMENT = /^req-\d+$/;
/** A section an editor added to the reviewer prompt, answered as a criterion of its own. */
const REVIEWER_NOTE = /^note-\d+$/;

/**
 * Whether a criterion is shown on the review screens: only those an editor set in the reviewer prompt (its checklist
 * and the sections added to it), never the writer prompt's requirements nor a key the reviewer made up. `listed` is the
 * checklist the server sent; without one (an older server, a snapshot) only the writer's requirements are left out.
 */
export function isShownCriterion(key: string, listed: readonly string[] = []): boolean {
  if (WRITER_REQUIREMENT.test(key)) return false;
  return listed.length === 0 || listed.includes(key) || REVIEWER_NOTE.test(key);
}

/** The task prompt's requirement lines the reviewer answers as checks, in prompt order. */
export function reviewRequirements(
  checks: readonly QuestionGenerationLiveCheck[],
  step: "PROMPT" | "REVIEW_PROMPT" = "REVIEW_PROMPT",
): ReviewRequirement[] {
  return promptDetails(checks, step).flatMap((detail): ReviewRequirement[] =>
    detail.key.startsWith(REQUIREMENT_PREFIX) && detail.text
      ? [{ key: detail.key.slice(REQUIREMENT_PREFIX.length), text: detail.text }]
      : [],
  );
}

/** True when the reviewer prompt had no criterion left, so the question is kept without a review. */
export function reviewNotRun(checks: readonly QuestionGenerationLiveCheck[]): boolean {
  return reviewPromptDetails(checks).some((detail) => detail.key === "notReviewed" && detail.text === "true");
}

/** The reviewer's (possibly half-written) answer: its verdict, every check it wrote so far and what to fix. */
export function reviewSummary(answer: unknown): ReviewSummary {
  if (!isRecord(answer)) return { verdict: null, checks: [], fixSuggestion: null };
  const verdict = answer.verdict === "PASS" || answer.verdict === "FAIL" ? answer.verdict : null;
  const checks = isRecord(answer.checks)
    ? Object.entries(answer.checks).map(([key, check]): ReviewCheck => {
        const fields = isRecord(check) ? check : {};
        return {
          key,
          ok: typeof fields.ok === "boolean" ? fields.ok : null,
          note: text(fields.note) ?? "",
          estimated: text(fields.estimated),
          applicable: fields.applicable !== false,
        };
      })
    : [];
  return { verdict, checks, fixSuggestion: text(answer.fixSuggestion) };
}

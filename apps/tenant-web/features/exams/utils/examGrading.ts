import type { ExamGradingStage, ExamGradingStatusResponse } from "@pte/api-client";
import type { ExamSession } from "../types";

/** A grading stage the server reports, or `DONE` for a closed exam with nothing left to grade or publish. */
export type ExamGradingFilter = ExamGradingStage | "DONE";

/** Every value of the filter, most urgent first; the order the filter lists them in. */
export const EXAM_GRADING_FILTERS: readonly ExamGradingFilter[] = [
  "FAILED",
  "SCORING",
  "AWAITING_FINALISATION",
  "AWAITING_PUBLICATION",
  "DONE",
];

/** The search parameter that carries the filter, so the dashboard can link to a filtered list. */
export const EXAM_GRADING_PARAM = "grading";

export function parseGradingFilter(value: string | null | undefined): ExamGradingFilter | null {
  return EXAM_GRADING_FILTERS.find((filter) => filter === value) ?? null;
}

/**
 * The exam's grading stage. The server lists only exams with work outstanding, so a closed exam it leaves out is
 * done; an exam that has not closed and has no work yet has no stage at all.
 */
export function gradingStageOf(
  session: ExamSession,
  statuses: ReadonlyMap<string, ExamGradingStatusResponse>,
): ExamGradingFilter | null {
  const status = statuses.get(session.id);
  if (status) return status.stage;
  return session.status === "CLOSED" ? "DONE" : null;
}

/**
 * How many answers or reports stand behind a kind of work, shown next to its label; null when no count applies.
 * The kind is the exam's own stage unless another is asked for (the one the list is filtered by).
 */
export function gradingCountOf(
  status: ExamGradingStatusResponse | undefined,
  kind: ExamGradingFilter | null = status?.stage ?? null,
): number | null {
  if (!status) return null;
  if (kind === "FAILED") return status.failedAnswers;
  if (kind === "SCORING") return status.scoringAnswers;
  if (kind === "AWAITING_PUBLICATION") return status.unpublishedResults;
  return null;
}

/**
 * What an exam's badge shows: its most urgent work, or, while the list is filtered by a kind of work, that kind (an
 * exam listed under "awaiting publication" says so even when failed answers are its most urgent work).
 */
export function gradingBadgeOf(
  session: ExamSession,
  statuses: ReadonlyMap<string, ExamGradingStatusResponse>,
  filter: ExamGradingFilter | null,
): ExamGradingFilter | null {
  const stage = gradingStageOf(session, statuses);
  return filter && stage ? filter : stage;
}

/**
 * Whether the exam has the kind of work the filter names. An exam can have several (failed answers and results
 * waiting to be finalised), so it is found under each of them, not only under the most urgent one its badge shows.
 */
export function hasGradingWork(
  session: ExamSession,
  statuses: ReadonlyMap<string, ExamGradingStatusResponse>,
  filter: ExamGradingFilter,
): boolean {
  const status = statuses.get(session.id);
  switch (filter) {
    case "FAILED":
      return (status?.failedAnswers ?? 0) > 0;
    case "SCORING":
      return (status?.scoringAnswers ?? 0) > 0;
    case "AWAITING_FINALISATION":
      return status?.awaitingFinalisation === true;
    case "AWAITING_PUBLICATION":
      return (status?.unpublishedResults ?? 0) > 0;
    case "DONE":
      return gradingStageOf(session, statuses) === "DONE";
  }
}

export function filterByGradingStage(
  sessions: readonly ExamSession[],
  statuses: ReadonlyMap<string, ExamGradingStatusResponse>,
  filter: ExamGradingFilter | null,
): ExamSession[] {
  if (!filter) return [...sessions];
  return sessions.filter((session) => hasGradingWork(session, statuses, filter));
}

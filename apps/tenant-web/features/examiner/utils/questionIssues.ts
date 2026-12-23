import type { ExaminerAnswerDetailResponse, ExaminerGradingIssueResponse } from "@pte/api-client";
import type { ExaminerWorkText } from "../constants";

/** How many question numbers the open-issues tooltip names before it says "and N more". */
export const MAX_NAMED_ISSUE_QUESTIONS = 5;

/**
 * The newest issue of each answer. The API lists issues oldest first, so a later one replaces an earlier one; an answer
 * whose newest issue was withdrawn is left out, as if it had never been reported.
 */
export function latestIssueByAnswer(
  issues: readonly ExaminerGradingIssueResponse[],
): ReadonlyMap<string, ExaminerGradingIssueResponse> {
  const latest = new Map<string, ExaminerGradingIssueResponse>();
  for (const issue of issues) {
    if (issue.answerPublicId) latest.set(issue.answerPublicId, issue);
  }
  for (const [answerId, issue] of latest) {
    if (issue.status === "WITHDRAWN") latest.delete(answerId);
  }
  return latest;
}

/** 1-based numbers, ascending, of the questions whose newest issue is still open. */
export function openIssueQuestionNumbers(
  answers: readonly ExaminerAnswerDetailResponse[],
  latest: ReadonlyMap<string, ExaminerGradingIssueResponse>,
): number[] {
  return answers.flatMap((answer, index) =>
    latest.get(answer.answerPublicId)?.status === "OPEN" ? [index + 1] : []);
}

/** "câu 1, 3" — or, past five questions, "câu 1, 2, 3, 4, 5 và 2 câu khác". */
export function openIssuesTooltip(text: ExaminerWorkText, numbers: readonly number[]): string {
  const shown = numbers.slice(0, MAX_NAMED_ISSUE_QUESTIONS).join(", ");
  const rest = numbers.length - MAX_NAMED_ISSUE_QUESTIONS;
  const questions = rest > 0
    ? text.OPEN_ISSUES_MORE.replace("{shown}", shown).replace("{count}", String(rest))
    : shown;
  return text.OPEN_ISSUES_TOOLTIP.replace("{questions}", questions);
}

/** "14:05 23/12/2026" in Vietnamese, the same parts in English. */
export function formatIssueTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale === "vi" ? "vi-VN" : "en-GB", {
    hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric",
  });
}

export type ReportIssueBlock = "unavailable" | "open" | "unsaved" | null;

/**
 * Why "Báo sự cố" is greyed out, or null when it can be used. Unstarted or finalized work needs no explanation (the API
 * refuses either way); an open issue on this question or an unsaved score each get a tooltip.
 */
export function reportIssueBlockOf(
  workflow: { status: string; canStart: boolean } | null | undefined, currentLocked: boolean, hasUnsaved: boolean,
): ReportIssueBlock {
  if (workflow?.status === "COMPLETED" || workflow?.canStart) return "unavailable";
  if (currentLocked) return "open";
  return hasUnsaved ? "unsaved" : null;
}

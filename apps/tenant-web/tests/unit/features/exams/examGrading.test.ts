import { describe, expect, it } from "vitest";
import type { ExamGradingStatusResponse } from "@pte/api-client";
import type { ExamSession } from "../../../../features/exams/types";
import {
  filterByGradingStage,
  gradingBadgeOf,
  gradingCountOf,
  gradingStageOf,
  parseGradingFilter,
} from "../../../../features/exams/utils/examGrading";

// Only the fields the grading helpers read; the rest of an exam does not matter here.
const exam = (id: string, status: ExamSession["status"]): ExamSession => ({ id, status }) as ExamSession;

const status = (
  sessionPublicId: string,
  stage: ExamGradingStatusResponse["stage"],
): ExamGradingStatusResponse => ({
  sessionPublicId,
  stage,
  failedAnswers: stage === "FAILED" ? 3 : 0,
  scoringAnswers: 5,
  awaitingFinalisation: stage === "FAILED",
  unpublishedResults: 7,
});

const statuses = new Map([
  ["failed", status("failed", "FAILED")],
  ["scoring-open", status("scoring-open", "SCORING")],
]);

describe("exam grading stage", () => {
  it("uses the stage the server reports", () => {
    expect(gradingStageOf(exam("failed", "CLOSED"), statuses)).toBe("FAILED");
    expect(gradingStageOf(exam("scoring-open", "OPEN"), statuses)).toBe("SCORING");
  });

  it("treats a closed exam the server does not list as done, and any other exam as having no stage", () => {
    expect(gradingStageOf(exam("finished", "CLOSED"), statuses)).toBe("DONE");
    expect(gradingStageOf(exam("upcoming", "SCHEDULED"), statuses)).toBeNull();
  });

  it("keeps only the exams in the chosen stage, and every exam without a filter", () => {
    const sessions = [exam("failed", "CLOSED"), exam("finished", "CLOSED"), exam("upcoming", "SCHEDULED")];

    expect(filterByGradingStage(sessions, statuses, "FAILED").map((s) => s.id)).toEqual(["failed"]);
    expect(filterByGradingStage(sessions, statuses, "DONE").map((s) => s.id)).toEqual(["finished"]);
    expect(filterByGradingStage(sessions, statuses, null)).toHaveLength(3);
  });

  it("finds an exam under every kind of work it has, not only the most urgent one", () => {
    const sessions = [exam("failed", "CLOSED"), exam("scoring-open", "OPEN")];

    // "failed" shows as FAILED, but its results also wait to be finalised and published.
    expect(filterByGradingStage(sessions, statuses, "AWAITING_FINALISATION").map((s) => s.id)).toEqual(["failed"]);
    expect(filterByGradingStage(sessions, statuses, "SCORING").map((s) => s.id)).toEqual(["failed", "scoring-open"]);
    expect(filterByGradingStage(sessions, statuses, "AWAITING_PUBLICATION")).toHaveLength(2);
  });

  it("shows the count that stands behind each stage", () => {
    expect(gradingCountOf(status("x", "FAILED"))).toBe(3);
    expect(gradingCountOf(status("x", "SCORING"))).toBe(5);
    expect(gradingCountOf(status("x", "AWAITING_PUBLICATION"))).toBe(7);
    expect(gradingCountOf(status("x", "AWAITING_FINALISATION"))).toBeNull();
    expect(gradingCountOf(undefined)).toBeNull();
  });

  it("shows the filtered kind of work on the badge, with its own count", () => {
    const failed = exam("failed", "CLOSED");

    expect(gradingBadgeOf(failed, statuses, null)).toBe("FAILED");
    expect(gradingBadgeOf(failed, statuses, "AWAITING_PUBLICATION")).toBe("AWAITING_PUBLICATION");
    expect(gradingCountOf(statuses.get("failed"), "AWAITING_PUBLICATION")).toBe(7);
    expect(gradingBadgeOf(exam("upcoming", "SCHEDULED"), statuses, "FAILED")).toBeNull();
  });

  it("reads only known filters from the address", () => {
    expect(parseGradingFilter("AWAITING_PUBLICATION")).toBe("AWAITING_PUBLICATION");
    expect(parseGradingFilter("nonsense")).toBeNull();
    expect(parseGradingFilter(null)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import type { AttemptReviewItemResponse } from "@pte/api-client";
import { isAiScoringDone } from "@/features/exams/utils/aiScoringDone";

const attempt = (counts: Partial<AttemptReviewItemResponse> = {}): AttemptReviewItemResponse => ({
  attemptPublicId: "attempt-1",
  studentPublicId: "student-1",
  studentName: "Student",
  attemptNumber: 1,
  submittedAt: "2026-12-20T09:00:00Z",
  answerCount: 4,
  scoredCount: 4,
  pendingCount: 0,
  aiScoringCount: 0,
  failedCount: 0,
  examinerPublicId: null,
  examinerName: null,
  examinerStatus: null,
  examinerEligibleCount: 0,
  examinerSavedCount: 0,
  ...counts,
});

describe("isAiScoringDone", () => {
  it("is done once every AI answer of every submission is scored", () => {
    expect(isAiScoringDone([attempt(), attempt({ attemptPublicId: "attempt-2" })])).toBe(true);
  });

  it("counts a submission without AI answers as done", () => {
    expect(isAiScoringDone([attempt(), attempt({ answerCount: 0, scoredCount: 0 })])).toBe(true);
  });

  it.each([
    ["waiting", { scoredCount: 3, pendingCount: 1 }],
    ["being scored", { scoredCount: 3, aiScoringCount: 1 }],
    ["failed", { scoredCount: 3, failedCount: 1 }],
  ])("is not done while an answer is %s", (_label, counts) => {
    expect(isAiScoringDone([attempt(), attempt(counts)])).toBe(false);
  });

  it("is not done while the list is loading or empty", () => {
    expect(isAiScoringDone(undefined)).toBe(false);
    expect(isAiScoringDone([])).toBe(false);
  });
});

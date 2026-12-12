import { describe, expect, it } from "vitest";
import type { QuestionGenerationLiveCheck } from "@pte/api-client";
import {
  reviewChecklist,
  reviewNotRun,
  reviewRequirements,
} from "../../../../features/questiongeneration/utils/reviewSummary";

const reviewPrompt = (details: { key: string; text: string }[]): QuestionGenerationLiveCheck[] => [
  // The live feed's check shape; only the fields these readers use are filled.
  {
    step: "REVIEW_PROMPT",
    status: "PASSED",
    details: details.map((detail) => ({ ...detail, unit: "text", value: null })),
  } as unknown as QuestionGenerationLiveCheck,
];

describe("review prompt readers", () => {
  it("lists the task prompt's requirements as checks in prompt order", () => {
    const checks = reviewPrompt([
      { key: "checklist", text: "clarity,oceanTopic" },
      { key: "requirement.req-1", text: "Question: six to twenty words" },
      { key: "requirement.req-2", text: "The question must be about animals." },
    ]);

    expect(reviewChecklist(checks)).toEqual(["clarity", "oceanTopic"]);
    expect(reviewRequirements(checks)).toEqual([
      { key: "req-1", text: "Question: six to twenty words" },
      { key: "req-2", text: "The question must be about animals." },
    ]);
    expect(reviewNotRun(checks)).toBe(false);
  });

  it("knows a question kept without a review because no criterion is left", () => {
    const checks = reviewPrompt([
      { key: "checklist", text: "" },
      { key: "notReviewed", text: "true" },
    ]);

    expect(reviewChecklist(checks)).toEqual([]);
    expect(reviewNotRun(checks)).toBe(true);
  });
});

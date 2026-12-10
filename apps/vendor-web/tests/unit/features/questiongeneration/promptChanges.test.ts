import { describe, expect, it } from "vitest";
import type { QuestionGenerationLiveCheck } from "@pte/api-client";
import { livePromptChanges, savedPromptChanges } from "../../../../features/questiongeneration/utils/promptChanges";
import { reviewSummary } from "../../../../features/questiongeneration/utils/reviewSummary";

const detail = (key: string, text: string) => ({ key, unit: "TEXT" as const, text, count: null });

const REVIEW_PROMPT: QuestionGenerationLiveCheck = {
  index: 0,
  step: "REVIEW_PROMPT",
  status: "PASSED",
  facts: {},
  details: [
    detail("checklist", "taskFidelity,oceanTopic"),
    detail("change.r1", "WRITER|Use a red umbrella."),
    detail("change.r2", "SHARED|Keep it | short."),
    detail("change.oceanTopic", "REVIEWER|Ocean topic: Is it about the ocean?"),
    detail("removed.1", "Six to twenty words."),
  ],
};

describe("prompt changes", () => {
  it("list every added line before the reviewer answers, as not reported yet", () => {
    const changes = livePromptChanges([REVIEW_PROMPT], reviewSummary({}));

    expect(changes.added.map((line) => [line.id, line.source, line.text, line.verdict])).toEqual([
      ["r1", "WRITER", "Use a red umbrella.", "notReported"],
      ["r2", "SHARED", "Keep it | short.", "notReported"],
      ["oceanTopic", "REVIEWER", "Ocean topic: Is it about the ocean?", "notReported"],
    ]);
    expect(changes.removed).toEqual(["Six to twenty words."]);
  });

  it("take a writer line's verdict from the requirements list and a criterion's from its own check", () => {
    const review = reviewSummary({
      checks: { oceanTopic: { ok: true, applicable: false, note: "Not a criterion" } },
      requirements: [
        { id: "r1", verdict: "met", note: "A red umbrella is held." },
        { id: "r2", verdict: "maybe" },
      ],
    });

    const [r1, r2, ocean] = livePromptChanges([REVIEW_PROMPT], review).added;

    expect([r1?.verdict, r1?.note]).toEqual(["met", "A red umbrella is held."]);
    expect(r2?.verdict).toBe("notReported");
    expect(ocean?.verdict).toBe("notApplicable");
  });

  it("are empty without a review prompt step and for a question saved before they were recorded", () => {
    expect(livePromptChanges([], reviewSummary({}))).toEqual({ added: [], removed: [] });
    expect(savedPromptChanges(undefined)).toEqual({ added: [], removed: [] });
    expect(savedPromptChanges({
      versions: { WRITER: 3 },
      added: [{ id: "r1", source: "WRITER", text: "x", verdict: "notMet" }],
      removed: [],
      notTraced: 0,
    }).added[0]).toEqual({ id: "r1", source: "WRITER", text: "x", verdict: "notMet", note: null });
  });
});

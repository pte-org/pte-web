import { describe, expect, it } from "vitest";
import type { QuestionGenerationLiveReview } from "@pte/api-client";
import { START_PLAYHEAD } from "../../../../../features/questiongeneration/replay/advance";
import { pastReviewOf } from "../../../../../features/questiongeneration/replay/pastReview";
import { newItem, newPrompt, newReview, newWrite } from "../../../../../features/questiongeneration/replay/steps";
import type { ItemScript } from "../../../../../features/questiongeneration/replay/scriptTypes";

// Only whether a verdict exists matters here.
const refused = { passed: false } as unknown as QuestionGenerationLiveReview;

const rewritten: ItemScript = {
  ...newItem(0),
  round: 2,
  steps: [
    newPrompt(1, null),
    newWrite(1, 1),
    { ...newReview(1, 1), text: "{\"verdict\":\"FAIL\"}", verdict: refused },
    newPrompt(2, null),
    newWrite(2, 2),
    { ...newReview(2, 2), verdict: refused },
  ],
};

describe("the review that sent a draft back", () => {
  it("is shown while the new round has not reached its own review", () => {
    const past = pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 4 });
    expect(past?.round).toBe(1);
    expect(past?.text).toContain("FAIL");
  });

  it("gives way to the review of the new round", () => {
    expect(pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 5 })).toBeNull();
  });

  it("is absent in the first round", () => {
    expect(pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 1 })).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import type { QuestionGenerationLiveReview } from "@pte/api-client";
import { START_PLAYHEAD } from "../../../../../features/questiongeneration/replay/advance";
import { pastReviewOf } from "../../../../../features/questiongeneration/replay/pastReview";
import { newItem, newMedia, newPrompt, newReview, newWrite } from "../../../../../features/questiongeneration/replay/steps";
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
    { ...newReview(2, 2), text: "{\"verdict\":\"FAIL\"}", verdict: refused },
    newMedia(2),
  ],
};

describe("the review that sent a draft back", () => {
  it("is shown while the new round has not reached its own review", () => {
    const past = pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 4 });
    expect(past?.round).toBe(1);
    expect(past?.text).toContain("FAIL");
  });

  it("stays while the review of the new round is being written", () => {
    expect(pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 5 })?.round).toBe(1);
  });

  it("gives way on the new review's own step once its verdict is in and typed to the end", () => {
    const typedAll = { ...START_PLAYHEAD, step: 5, charMilli: 1000 * "{\"verdict\":\"FAIL\"}".length };
    expect(pastReviewOf(rewritten, typedAll)).toBeNull();
  });

  it("gives way once the review of the new round is over", () => {
    expect(pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 6 })).toBeNull();
  });

  it("is kept from its text when a snapshot lost its verdict to the picture review", () => {
    const steps = rewritten.steps.map((step, at) => (at === 2 && step.kind === "review" ? { ...step, verdict: null } : step));
    expect(pastReviewOf({ ...rewritten, steps }, { ...START_PLAYHEAD, step: 4 })?.round).toBe(1);
  });

  it("is not a review a stop cut off", () => {
    const steps = rewritten.steps.map((step, at) =>
      at === 2 && step.kind === "review" ? { ...step, verdict: null, superseded: true } : step);
    expect(pastReviewOf({ ...rewritten, steps }, { ...START_PLAYHEAD, step: 4 })).toBeNull();
  });

  it("is absent in the first round", () => {
    expect(pastReviewOf(rewritten, { ...START_PLAYHEAD, step: 1 })).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { isShownCriterion } from "../../../../../features/questiongeneration/utils/reviewSummary";

describe("the criteria the review screens show", () => {
  const listed = ["taskFidelity", "topicMustIsBird"];

  it("shows the reviewer checklist and the sections an editor added", () => {
    expect(isShownCriterion("taskFidelity", listed)).toBe(true);
    expect(isShownCriterion("note-1", listed)).toBe(true);
  });

  it("keeps the writer prompt's requirements and made-up keys inside", () => {
    expect(isShownCriterion("req-1", listed)).toBe(false);
    expect(isShownCriterion("somethingElse", listed)).toBe(false);
  });

  it("without a checklist leaves out only the writer's requirements", () => {
    expect(isShownCriterion("req-3")).toBe(false);
    expect(isShownCriterion("clarity")).toBe(true);
  });
});

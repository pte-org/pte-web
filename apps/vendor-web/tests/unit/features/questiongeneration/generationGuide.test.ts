import { describe, expect, it } from "vitest";
import { GENERATION_GUIDE_COPY } from "../../../../features/questiongeneration/generationGuide";

describe("generation guide copy", () => {
  it("says the same things in both languages", () => {
    const { en, vi } = GENERATION_GUIDE_COPY;
    expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort());
    expect(vi.STEPS).toHaveLength(en.STEPS.length);
    expect(vi.MARKS).toHaveLength(en.MARKS.length);
    expect(vi.STOPS).toHaveLength(en.STOPS.length);
  });

  it("names the configured rounds, not the AI calls behind them", () => {
    for (const copy of Object.values(GENERATION_GUIDE_COPY)) {
      expect(copy.ROUNDS_BODY).toContain("{rounds}");
      expect(copy.ROUNDS_BODY).not.toContain("{calls}");
    }
  });
});

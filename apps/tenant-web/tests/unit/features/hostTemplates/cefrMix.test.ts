import { describe, expect, it } from "vitest";
import {
  cefrMixOf,
  cefrMixPayload,
  isCefrMixChanged,
  isCefrMixInvalid,
} from "../../../../features/hostTemplates/utils/cefrMix";

const even = {
  cefrTargets: [
    { level: "B1", percent: 25 },
    { level: "B2", percent: 25 },
    { level: "C1", percent: 25 },
    { level: "C2", percent: 25 },
  ],
};

describe("host template CEFR mix", () => {
  it("starts from the saved mix, or empty fields when there is none", () => {
    expect(cefrMixOf(even)).toEqual({ A1: "", A2: "", B1: "25", B2: "25", C1: "25", C2: "25" });
    expect(cefrMixOf({ cefrTargets: [] })).toEqual({ A1: "", A2: "", B1: "", B2: "", C1: "", C2: "" });
  });

  it("sends nothing while the mix is untouched, so the template keeps its own", () => {
    const draft = cefrMixOf(even);

    expect(isCefrMixChanged(draft, even)).toBe(false);
    expect(isCefrMixInvalid(draft, even)).toBe(false);
    expect(cefrMixPayload(draft, even)).toEqual({});
  });

  it("sends an edited mix without the levels left at 0", () => {
    const draft = { ...cefrMixOf(even), A1: "0", B1: "40", C2: "10" };

    expect(isCefrMixChanged(draft, even)).toBe(true);
    expect(isCefrMixInvalid(draft, even)).toBe(false);
    expect(cefrMixPayload(draft, even)).toEqual({
      cefrTargets: [
        { level: "B1", percent: 40 },
        { level: "B2", percent: 25 },
        { level: "C1", percent: 25 },
        { level: "C2", percent: 10 },
      ],
    });
  });

  it("marks an edited mix that does not add up to 100", () => {
    expect(isCefrMixInvalid({ ...cefrMixOf(even), B1: "30" }, even)).toBe(true);
    expect(isCefrMixInvalid({ ...cefrMixOf(even), B1: "24.5", B2: "25.5" }, even)).toBe(true);
  });

  it("does not ask an empty template to set a mix it was never given", () => {
    const none = { cefrTargets: [] };

    expect(isCefrMixInvalid(cefrMixOf(none), none)).toBe(false);
  });
});

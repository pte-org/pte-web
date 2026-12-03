import { describe, expect, it } from "vitest";
import {
  countDistinctTaskTypes,
  formatAchievedOfMax,
  formatMessage,
  formatRubricMaxTotal,
  groupTaskTypesBySkill,
  hasEnabledGate,
  hasLevelDetail,
  scoringMethods,
  traitDisplayName,
  uncalibratedLabel,
} from "../../../../features/scoringrubric/rubricView";
import { rubric, trait } from "./fixtures";

describe("groupTaskTypesBySkill", () => {
  const ra = rubric("READ_ALOUD", ["SPEAKING"]);
  const rs = rubric("REPEAT_SENTENCE", ["LISTENING", "SPEAKING"]);
  const we = rubric("WRITE_ESSAY", ["WRITING"]);
  const wfd = rubric("WRITE_FROM_DICTATION", ["LISTENING", "WRITING"]);

  it("lists every task type under each skill it counts toward, in skill order, keeping API order", () => {
    const groups = groupTaskTypesBySkill([ra, rs, we, wfd], "ALL");
    expect(groups.map((group) => group.skill)).toEqual(["SPEAKING", "WRITING", "LISTENING"]);
    expect(groups[0].taskTypes.map((item) => item.taskType)).toEqual(["READ_ALOUD", "REPEAT_SENTENCE"]);
    expect(groups[1].taskTypes.map((item) => item.taskType)).toEqual(["WRITE_ESSAY", "WRITE_FROM_DICTATION"]);
    expect(groups[2].taskTypes.map((item) => item.taskType)).toEqual([
      "REPEAT_SENTENCE",
      "WRITE_FROM_DICTATION",
    ]);
  });

  it("keeps only the filtered skill", () => {
    const groups = groupTaskTypesBySkill([ra, rs, we, wfd], "LISTENING");
    expect(groups).toHaveLength(1);
    expect(groups[0].taskTypes).toHaveLength(2);
  });

  it("counts distinct task types, not group rows", () => {
    expect(countDistinctTaskTypes([ra, rs, we, wfd, rs])).toBe(4);
  });
});

describe("gates and totals", () => {
  it("reports a gate only when at least one gate trait is enabled", () => {
    expect(hasEnabledGate(rubric("X", ["WRITING"], { gates: [] }))).toBe(false);
    expect(
      hasEnabledGate(rubric("X", ["WRITING"], { gates: [{ traitKey: "CONTENT", enabled: false }] })),
    ).toBe(false);
    expect(
      hasEnabledGate(rubric("X", ["WRITING"], { gates: [{ traitKey: "CONTENT", enabled: true }] })),
    ).toBe(true);
  });

  it("sums the declared maxima and names a per-word scale instead of inventing a number", () => {
    expect(formatRubricMaxTotal([trait("CONTENT", 6), trait("FORM", 2), trait("GRAMMAR", 2)], "N")).toBe("10");
    expect(
      formatRubricMaxTotal([trait("CONTENT", null, true), trait("PRONUNCIATION", 5), trait("ORAL_FLUENCY", 5)], "N"),
    ).toBe("N + 10");
    expect(formatRubricMaxTotal([trait("CONTENT", null, true)], "N")).toBe("N");
    expect(formatRubricMaxTotal([], "N")).toBeNull();
  });

  it("formats achieved over maximum", () => {
    expect(formatAchievedOfMax(3, 5)).toBe("3/5");
    expect(formatAchievedOfMax(0, "N")).toBe("0/N");
  });
});

describe("labels", () => {
  it("shows the API's uncalibrated label, falls back when it is blank, and shows nothing when calibrated", () => {
    expect(uncalibratedLabel({ calibrated: false, label: "chưa hiệu chỉnh với dữ liệu người chấm" }, "fb")).toBe(
      "chưa hiệu chỉnh với dữ liệu người chấm",
    );
    expect(uncalibratedLabel({ calibrated: false, label: "  " }, "fallback")).toBe("fallback");
    expect(uncalibratedLabel({ calibrated: false, label: null }, "fallback")).toBe("fallback");
    expect(uncalibratedLabel({ calibrated: true, label: null }, "fallback")).toBeNull();
    expect(uncalibratedLabel(null, "fallback")).toBeNull();
  });

  it("picks the trait name for the locale", () => {
    const content = trait("CONTENT", 6);
    expect(traitDisplayName(content, "vi")).toBe("CONTENT vi");
    expect(traitDisplayName(content, "en")).toBe("CONTENT en");
  });

  it("fills placeholders and leaves unknown ones visible", () => {
    expect(formatMessage("{a} of {b} ({c})", { a: 1, b: "x" })).toBe("1 of x ({c})");
  });
});

describe("scoringMethods", () => {
  it("names each scorer once, in trait order", () => {
    const traits = [
      trait("content", 5, false, { source: "AI_LLM" }),
      trait("form", 2, false, { source: "MECHANICAL" }),
      trait("grammar", 2, false, { source: "AI_LLM" }),
    ];
    expect(scoringMethods(rubric("WRITE_ESSAY", ["WRITING"], { traits }))).toEqual(["AI_LLM", "MECHANICAL"]);
  });

  it("scores a task type without traits against the answer key", () => {
    expect(scoringMethods(rubric("FIB_READING", ["READING"]))).toEqual(["OBJECTIVE"]);
  });
});

describe("hasLevelDetail", () => {
  it("is true for a trait with level descriptions or scored by Azure, false otherwise", () => {
    expect(hasLevelDetail(trait("content", 6, false, { levels: [{ level: 0, text: "none" }] }))).toBe(true);
    expect(hasLevelDetail(trait("pronunciation", 5, false, { source: "AZURE" }))).toBe(true);
    expect(hasLevelDetail(trait("form", 2))).toBe(false);
  });
});

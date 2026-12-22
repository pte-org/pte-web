import { describe, expect, it } from "vitest";
import { groupChanges } from "../../../../features/scoringrubric/versionDiffGroups";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";

const T = RUBRIC_EDIT_TEXT.vi;
const change = (path: string, beforeValue: string | null, afterValue: string | null) => ({ path, beforeValue, afterValue });
const names = new Map([["SUMMARIZE_WRITTEN_TEXT.CONTENT", "Nội dung"]]);

describe("groupChanges", () => {
  it("puts a trait's settings and level texts in one group, levels in order", () => {
    const [group] = groupChanges([
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[5]", null, "\"new top\""),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.traitScales.CONTENT", "4", "5"),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[4]", "\"old\"", "\"rewritten\""),
    ], names, T);

    expect(group).toMatchObject({ key: "SUMMARIZE_WRITTEN_TEXT.CONTENT", taskType: "SUMMARIZE_WRITTEN_TEXT", title: "Nội dung" });
    expect(group.facts).toEqual([{ taskType: "SUMMARIZE_WRITTEN_TEXT", what: T.changeScale, before: "4", after: "5" }]);
    expect(group.texts).toEqual([
      { level: 4, before: "old", after: "rewritten" },
      { level: 5, before: null, after: "new top" },
    ]);
    // The scale went up because level 5 was added: two edits, not three.
    expect(group.count).toBe(2);
  });

  it("reports only the level that really changed when the active version stores no level texts", () => {
    const active = new Map([["SUMMARIZE_WRITTEN_TEXT.CONTENT", ["zero", "one"]]]);
    const groups = groupChanges([
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[0]", null, "\"zero\""),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[1]", null, "\"one, reworded\""),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[2]", null, "\"hihihi\""),
    ], names, T, active);

    expect(groups[0].texts).toEqual([
      { level: 1, before: "one", after: "one, reworded" },
      { level: 2, before: null, after: "hihihi" },
    ]);
  });

  it("reports only the removed top level when the version goes back to Pearson's texts", () => {
    const active = new Map([["SUMMARIZE_WRITTEN_TEXT.CONTENT", ["zero", "one", "custom top"]]]);
    const pearson = new Map([["SUMMARIZE_WRITTEN_TEXT.CONTENT", ["zero", "one"]]]);
    const [group] = groupChanges([
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.traitScales.CONTENT", "2", "1"),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[0]", "\"zero\"", null),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[1]", "\"one\"", null),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[2]", "\"custom top\"", null),
    ], names, T, active, pearson);

    expect(group.texts).toEqual([{ level: 2, before: "custom top", after: null }]);
    expect(group.count).toBe(1);
  });

  it("drops a trait whose level texts match the active ones", () => {
    const active = new Map([["SUMMARIZE_WRITTEN_TEXT.CONTENT", ["zero"]]]);
    expect(groupChanges([change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[0]", null, "\"zero\"")], names, T, active))
      .toEqual([]);
  });

  it("keeps Form bands, system settings and unknown paths in their own groups", () => {
    const groups = groupChanges([
      change("taskTypes.WRITE_ESSAY.formBands[0].minWords", "200", "180"),
      change("azureBandMappingVersion", "1", "2"),
      change("catalogVersion", "3", "4"),
      change("somethingNew", "1", "2"),
    ], names, T);

    expect(groups.map((group) => [group.key, group.title, group.count])).toEqual([
      ["WRITE_ESSAY.FORM_BANDS", T.changeForm, 1],
      ["SYSTEM", "Hệ thống", 2],
      ["OTHER", T.change, 1],
    ]);
  });

  it("reads a trait's thresholds as one line in its own group, the before side filled from the active rubric", () => {
    const pronunciation = "taskTypes.READ_ALOUD.levelThresholds.PRONUNCIATION";
    const thresholds = new Map([["READ_ALOUD.PRONUNCIATION", { kind: "AZURE_SCORE", active: [20, 40, 60, 80, 90], pearson: [20, 40, 60, 80, 90] }]]);
    const groups = groupChanges([
      change("taskTypes.READ_ALOUD.traitScales.PRONUNCIATION", "5", "6"),
      ...[30, 45, 60, 75, 90, 100].map((value, index) => change(`${pronunciation}[${index}]`, null, String(value))),
    ], new Map([["READ_ALOUD.PRONUNCIATION", "Phát âm"]]), T, new Map(), new Map(), thresholds);

    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ key: "READ_ALOUD.PRONUNCIATION", title: "Phát âm", count: 2 });
    expect(groups[0].facts[1]).toEqual({ taskType: "READ_ALOUD", what: "ngưỡng mức (Điểm Azure ≥)",
      before: "20 · 40 · 60 · 80 · 90", after: "30 · 45 · 60 · 75 · 90 · 100" });
  });

  it("does not count a threshold line that only follows from a level added, but counts one that edits a kept level", () => {
    const pronunciation = "taskTypes.DESCRIBE_IMAGE.levelThresholds.PRONUNCIATION";
    const key = "DESCRIBE_IMAGE.PRONUNCIATION";
    const thresholds = new Map([[key, { kind: "AZURE_SCORE", active: [30, 45, 60, 75, 90], pearson: [30, 45, 60, 75, 90] }]]);
    const levelSix = (secondLevel: number) => groupChanges([
      change(`${pronunciation}[1]`, null, String(secondLevel)),
      ...[30, 60, 75, 90, 100].map((value, index) => change(`${pronunciation}[${index === 0 ? 0 : index + 1}]`, null, String(value))),
      change("taskTypes.DESCRIBE_IMAGE.levelTexts.PRONUNCIATION[6]", null, "\"hehe\""),
      change("taskTypes.DESCRIBE_IMAGE.traitScales.PRONUNCIATION", "5", "6"),
    ], new Map([[key, "Phát âm"]]), T, new Map(), new Map(), thresholds);

    const added = levelSix(45);
    expect(added[0].facts.map((fact) => fact.after)).toContain("30 · 45 · 60 · 75 · 90 · 100");
    expect(added[0].count).toBe(1);
    expect(levelSix(50)[0].count).toBe(2);
  });

  it("drops the removed level's threshold when the active version reads the defaults and the draft stores fewer", () => {
    const pronunciation = "taskTypes.READ_ALOUD.levelThresholds.PRONUNCIATION";
    const key = "READ_ALOUD.PRONUNCIATION";
    const thresholds = new Map([[key, { kind: "AZURE_SCORE", active: [30, 45, 60, 75, 90], pearson: [30, 45, 60, 75, 90] }]]);
    const groups = groupChanges([
      ...[30, 45, 60, 75].map((value, index) => change(`${pronunciation}[${index}]`, null, String(value))),
      change("taskTypes.READ_ALOUD.traitScales.PRONUNCIATION", "5", "4"),
    ], new Map([[key, "Phát âm"]]), T, new Map([[key, ["zero", "one", "two", "three", "four", "five"]]]), new Map(), thresholds);

    expect(groups[0].facts[0]).toMatchObject({ before: "30 · 45 · 60 · 75 · 90", after: "30 · 45 · 60 · 75" });
    // Neither side stores level texts, so the dropped level comes from the active rubric; it is the one change counted.
    expect(groups[0].texts).toEqual([{ level: 5, before: "five", after: null }]);
    expect(groups[0].count).toBe(1);
  });

  it("does not add a dropped level twice when the server already lists its text", () => {
    const key = "SUMMARIZE_WRITTEN_TEXT.CONTENT";
    const groups = groupChanges([
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.traitScales.CONTENT", "2", "1"),
      change("taskTypes.SUMMARIZE_WRITTEN_TEXT.levelTexts.CONTENT[2]", "\"two\"", null),
    ], names, T, new Map([[key, ["zero", "one", "two"]]]));
    expect(groups[0].texts).toEqual([{ level: 2, before: "two", after: null }]);
    expect(groups[0].count).toBe(1);
  });

  it("keeps the thresholds a draft does not touch when it appends one to a stored list", () => {
    const content = "taskTypes.REPEAT_SENTENCE.levelThresholds.CONTENT";
    const thresholds = new Map([["REPEAT_SENTENCE.CONTENT", { kind: "SEQUENCE_PERCENT", active: [10, 30, 50], pearson: [25, 50, 75] }]]);
    const groups = groupChanges([change(`${content}[3]`, null, "90")], names, T, new Map(), new Map(), thresholds);
    expect(groups[0].facts[0]).toMatchObject({ before: "10 · 30 · 50", after: "10 · 30 · 50 · 90" });
  });

  it("shows only the thresholds that stay when a stored list gets shorter, and the defaults when none is stored", () => {
    const content = "taskTypes.REPEAT_SENTENCE.levelThresholds.CONTENT";
    const source = { kind: "SEQUENCE_PERCENT", active: [10, 30, 50, 70], pearson: [25, 50, 75] };
    const thresholds = new Map([["REPEAT_SENTENCE.CONTENT", source]]);
    const shorter = groupChanges([change(`${content}[2]`, "50", "60"), change(`${content}[3]`, "70", null)], names, T,
      new Map(), new Map(), thresholds);
    expect(shorter[0].facts[0]).toMatchObject({ what: "ngưỡng mức (% từ đúng thứ tự ≥)", before: "10 · 30 · 50 · 70", after: "10 · 30 · 60" });

    const reset = groupChanges([10, 30, 50, 70].map((value, index) => change(`${content}[${index}]`, String(value), null)), names, T,
      new Map(), new Map(), thresholds);
    expect(reset[0].facts[0]).toMatchObject({ before: "10 · 30 · 50 · 70", after: "25 · 50 · 75" });
  });
});

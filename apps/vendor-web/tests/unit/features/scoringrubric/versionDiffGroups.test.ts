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

  it("keeps Form bands and unknown paths in their own groups", () => {
    const groups = groupChanges([
      change("taskTypes.WRITE_ESSAY.formBands[0].minWords", "200", "180"),
      change("azureBandMappingVersion", "1", "2"),
    ], names, T);

    expect(groups.map((group) => [group.key, group.title])).toEqual([
      ["WRITE_ESSAY.FORM_BANDS", T.changeForm],
      ["OTHER", T.change],
    ]);
  });
});

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { RubricObjectiveRuleResponse, RubricTaskParameters } from "@pte/api-client";
import { ObjectiveRuleEditor } from "../../../../features/scoringrubric/components/_ObjectiveRuleEditor";
import { OBJECTIVE_DEFAULT_POLICY, RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { rubric } from "./fixtures";

const T = RUBRIC_EDIT_TEXT.vi;
const render = (element: ReactElement): string => renderToStaticMarkup(createElement(LocaleProvider, null, element));
const value = (objectiveRule?: RubricTaskParameters["objectiveRule"]): RubricTaskParameters =>
  ({ traitScales: {}, formBands: null, gateEnabled: {}, ...(objectiveRule ? { objectiveRule } : {}) });
const rule = (code: string, editableFields: RubricObjectiveRuleResponse["editableFields"]): RubricObjectiveRuleResponse => ({
  code, descriptionVi: "Mô tả đã lưu", editableFields, ...OBJECTIVE_DEFAULT_POLICY, pearsonDefault: true,
});
const editor = (objectiveRule: RubricObjectiveRuleResponse, parameters = value()): string => render(createElement(ObjectiveRuleEditor, {
  rubric: rubric("TASK", ["READING"], { objectiveRule }), value: parameters, disabled: false, text: T, onChange: () => undefined,
}));

describe("ObjectiveRuleEditor", () => {
  it("shows only the choices the rule family declares", () => {
    const choices = editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]));
    expect(choices).toContain(T.fieldcredit);
    expect(choices).toContain(T.fieldrightPoints);
    expect(choices).toContain(T.fieldwrongPoints);
    expect(editor(rule("WORD_CHOICES", ["credit", "rightPoints", "wrongPoints"]))).toContain(T.fieldwrongPointsWords);
    const order = editor(rule("ORDER", ["rightPoints"]));
    expect(order).toContain(T.fieldrightPointsPairs);
    expect(order).not.toContain(T.fieldcredit);
    expect(order).toContain("25 điểm");
  });

  it("offers half up or half down rounding and greys it when only a fully right answer scores", () => {
    const fields: RubricObjectiveRuleResponse["editableFields"] = ["credit", "rightPoints", "wrongPoints", "rounding"];
    const html = editor(rule("CHOICES", fields));
    expect(html).toContain(T.fieldrounding);
    expect(html).toContain(T.roundingHALF_UP);
    const order = editor(rule("ORDER", ["rightPoints", "rounding"]), value({ rightPoints: 50, rounding: "HALF_DOWN" }));
    expect(order).toContain(T.roundingHALF_DOWN);
    expect(order).toContain("12 điểm");
    const all = editor(rule("CHOICES", fields), value({ credit: "ALL_OR_NOTHING" }));
    expect(all.match(/<button[^>]*disabled=""[^>]*>/g)?.length ?? 0).toBeGreaterThan(0);
    expect(editor(rule("SINGLE_CHOICE", ["rightScore", "wrongScore"]))).not.toContain(T.fieldrounding);
  });

  it("names the points' box after the unit of each family", () => {
    expect(editor(rule("GAPS", ["credit", "rightPoints"]))).toContain(T.fieldrightPointsGaps);
    expect(editor(rule("TYPED_GAPS", ["credit", "caseSensitive", "rightPoints"]))).toContain(T.fieldrightPointsGaps);
    const dictation = editor(rule("DICTATION", ["wordOrder", "caseSensitive", "rightPoints"]), value({ rightPoints: 80 }));
    expect(dictation).toContain(T.fieldrightPointsDictation);
    expect(dictation).toContain("48 điểm");
    expect(dictation).not.toContain(T.fieldrightPoints);
  });

  it("flags a gap worth more than 100 points and greys its points when only a fully right answer scores", () => {
    expect(editor(rule("GAPS", ["credit", "rightPoints"]), value({ rightPoints: 120 }))).toContain("vượt mức 100");
    const all = editor(rule("GAPS", ["credit", "rightPoints"]), value({ credit: "ALL_OR_NOTHING" }));
    expect(all.match(/<input[^>]*disabled=""/g)).toHaveLength(1);
    expect(editor(rule("DICTATION", ["wordOrder", "caseSensitive", "rightPoints"])).match(/<input[^>]*disabled=""/g)).toBeNull();
  });

  it("lets a single-choice rule set its right and wrong scores and shows its saved description", () => {
    const html = editor(rule("SINGLE_CHOICE", ["rightScore", "wrongScore"]), value({ rightScore: 80, wrongScore: 20 }));
    expect(html).toContain(T.fieldrightScore);
    expect(html).toContain(T.fieldwrongScore);
    expect(html).toContain("80 điểm");
    expect(html).toContain("20 điểm");
    expect(html).toContain("Mô tả đã lưu");
  });

  it("flags a wrong score above the right one", () => {
    const html = editor(rule("SINGLE_CHOICE", ["rightScore", "wrongScore"]), value({ rightScore: 40, wrongScore: 60 }));
    expect(html).toContain(T.wrongAboveRight);
  });

  it("recomputes the worked example and offers a restore once the draft differs", () => {
    const html = editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]), value({ wrongPoints: 0 }));
    expect(html).toContain("67 điểm");
    expect(html).toContain(T.objectiveRestore);
    expect(editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]))).not.toContain(T.objectiveRestore);
  });

  it("flags a right choice worth more than 100 points", () => {
    const html = editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]), value({ rightPoints: 150 }));
    expect(html).toContain("Quy tắc có thể ra tới 150 điểm, vượt mức 100.");
    expect(editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]), value({ rightPoints: 100 }))).not.toContain("vượt mức 100");
  });

  it("greys out both points when only a fully right answer scores", () => {
    const html = editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"]), value({ credit: "ALL_OR_NOTHING" }));
    expect(html.match(/<input[^>]*disabled=""/g)).toHaveLength(2);
    // The boxes are greyed too, not only locked.
    expect(html.match(/\[&amp;_div:has\(&gt;input\)\]:bg-\[var\(--surface-subtle\)\]/g)).toHaveLength(2);
    expect(editor(rule("CHOICES", ["credit", "rightPoints", "wrongPoints"])).match(/<input[^>]*disabled=""/g)).toBeNull();
  });
});

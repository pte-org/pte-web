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
  code, descriptionVi: "Mô tả đã lưu", editableFields, ...OBJECTIVE_DEFAULT_POLICY, maxWrongPenalty: 5, pearsonDefault: true,
});
const editor = (objectiveRule: RubricObjectiveRuleResponse, parameters = value()): string => render(createElement(ObjectiveRuleEditor, {
  rubric: rubric("TASK", ["READING"], { objectiveRule }), value: parameters, disabled: false, text: T, onChange: () => undefined,
}));

describe("ObjectiveRuleEditor", () => {
  it("shows only the choices the rule family declares", () => {
    const choices = editor(rule("CHOICES", ["credit", "wrongPenalty"]));
    expect(choices).toContain(T.fieldcredit);
    expect(choices).toContain(T.fieldwrongPenalty);
    expect(choices).not.toContain(T.fieldorderUnit);
    const order = editor(rule("ORDER", ["orderUnit"]));
    expect(order).toContain(T.fieldorderUnit);
    expect(order).not.toContain(T.fieldcredit);
  });

  it("lets a single-choice rule set its right and wrong scores and shows its saved description", () => {
    const html = editor(rule("SINGLE_CHOICE", ["rightScore", "wrongScore"]), value({ rightScore: 80, wrongScore: 20 }));
    expect(html).toContain(T.fieldrightScore);
    expect(html).toContain(T.fieldwrongScore);
    expect(html).toContain("80%");
    expect(html).toContain("20%");
    expect(html).toContain("Mô tả đã lưu");
  });

  it("flags a wrong score above the right one", () => {
    const html = editor(rule("SINGLE_CHOICE", ["rightScore", "wrongScore"]), value({ rightScore: 40, wrongScore: 60 }));
    expect(html).toContain(T.wrongAboveRight);
  });

  it("recomputes the worked example and offers a restore once the draft differs", () => {
    const html = editor(rule("CHOICES", ["credit", "wrongPenalty"]), value({ wrongPenalty: 0 }));
    expect(html).toContain("67%");
    expect(html).toContain(T.objectiveRestore);
    expect(editor(rule("CHOICES", ["credit", "wrongPenalty"]))).not.toContain(T.objectiveRestore);
  });
});

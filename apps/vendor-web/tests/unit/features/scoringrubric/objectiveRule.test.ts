import { describe, expect, it } from "vitest";
import type { RubricObjectiveRuleResponse, RubricTaskParameters } from "@pte/api-client";
import {
  choicePointsTooHigh, exampleScore, isDefaultPolicy, pointsValid, policyOf, storedPolicy, withPolicy,
} from "../../../../features/scoringrubric/objectiveRule";
import { parametersFromRubrics, parametersLookValid } from "../../../../features/scoringrubric/versionEditing";
import { describeChange } from "../../../../features/scoringrubric/versionImpact";
import { OBJECTIVE_DEFAULT_POLICY, RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { rubric } from "./fixtures";

const T = RUBRIC_EDIT_TEXT.vi;
const rule = (overrides: Partial<RubricObjectiveRuleResponse> = {}): RubricObjectiveRuleResponse => ({
  code: "CHOICES", descriptionVi: "vi", descriptionEn: "en", editableFields: ["credit", "rightPoints", "wrongPoints"],
  ...OBJECTIVE_DEFAULT_POLICY, pearsonDefault: true, ...overrides,
});
const base = (): RubricTaskParameters => ({ traitScales: {}, formBands: null, gateEnabled: {} });

describe("objective rule policy", () => {
  it("a version on the default sends no policy; a changed one sends only what differs", () => {
    expect(storedPolicy(rule())).toBeNull();
    expect(storedPolicy(rule({ pearsonDefault: false, rightPoints: 80, wrongPoints: 0 })))
      .toEqual({ rightPoints: 80, wrongPoints: 0 });
    expect(storedPolicy(null)).toBeNull();
  });

  it("editing keeps only the fields that differ from the default and restoring drops the key", () => {
    const changed = withPolicy(base(), { ...policyOf(base()), credit: "ALL_OR_NOTHING" });
    expect(changed.objectiveRule).toEqual({ credit: "ALL_OR_NOTHING" });
    expect(isDefaultPolicy(changed)).toBe(false);
    const back = withPolicy(changed, { ...policyOf(changed), credit: "PARTIAL" });
    expect(back).not.toHaveProperty("objectiveRule");
    expect(withPolicy(changed, null)).not.toHaveProperty("objectiveRule");
  });

  it("the worked example matches the server's formulas", () => {
    const d = policyOf(base());
    expect(exampleScore("CHOICES", d)).toBe(33); // (2 - 1) / 3
    expect(exampleScore("CHOICES", { ...d, wrongPoints: 0 })).toBe(67);
    expect(exampleScore("CHOICES", { ...d, wrongPoints: 200 })).toBe(0);
    expect(exampleScore("CHOICES", { ...d, rightPoints: 80, wrongPoints: 50 })).toBe(37); // (160 - 50) / 3
    expect(exampleScore("CHOICES", { ...d, rightPoints: 0.75, wrongPoints: 0 })).toBe(1); // 0.5 rounds up
    expect(exampleScore("WORD_CHOICES", { ...d, credit: "ALL_OR_NOTHING" })).toBe(0);
    expect(exampleScore("ORDER", d)).toBe(25); // 1 of 4 pairs
    expect(exampleScore("ORDER", { ...d, rightPoints: 80 })).toBe(20); // 80 x 1 / 4
    expect(exampleScore("ORDER", { ...d, rightPoints: 50 })).toBe(13); // 12.5 rounds up
    expect(exampleScore("ORDER", { ...d, rightPoints: 50, rounding: "HALF_DOWN" })).toBe(12); // 12.5 rounds down
    expect(exampleScore("GAPS", { ...d, rightPoints: 50, rounding: "HALF_DOWN" })).toBe(37); // 37.5
    expect(exampleScore("DICTATION", { ...d, rightPoints: 80, rounding: "HALF_DOWN" })).toBe(48); // not a half
    expect(exampleScore("CHOICES", { ...d, rightPoints: 0.75, wrongPoints: 0, rounding: "HALF_DOWN" })).toBe(0); // 0.5
    expect(exampleScore("GAPS", d)).toBe(75);
    expect(exampleScore("GAPS", { ...d, rightPoints: 80 })).toBe(60); // 80 x 3 / 4
    expect(exampleScore("TYPED_GAPS", { ...d, rightPoints: 80, credit: "ALL_OR_NOTHING" })).toBe(0);
    expect(exampleScore("TYPED_GAPS", { ...d, credit: "ALL_OR_NOTHING" })).toBe(0);
    expect(exampleScore("DICTATION", d)).toBe(60); // 3 in order of 5
    expect(exampleScore("DICTATION", { ...d, wordOrder: "ANY_ORDER" })).toBe(80);
    expect(exampleScore("DICTATION", { ...d, rightPoints: 80 })).toBe(48); // 80 x 3 / 5
    expect(exampleScore("SINGLE_CHOICE", d)).toBe(100);
    expect(exampleScore("SINGLE_CHOICE", { ...d, rightScore: 80 })).toBe(80);
  });

  it("the read parameters carry the policy and points the server would refuse block saving", () => {
    const task = rubric("MC_READING_MULTIPLE", ["READING"], { objectiveRule: rule({ pearsonDefault: false, wrongPoints: 250.5 }) });
    const document = parametersFromRubrics([task]);
    expect(document.taskTypes.MC_READING_MULTIPLE.objectiveRule).toEqual({ wrongPoints: 250.5 });
    expect(parametersLookValid(document, [task])).toBe(true);
    document.taskTypes.MC_READING_MULTIPLE.objectiveRule = { rightPoints: 100.5 };
    expect(parametersLookValid(document, [task])).toBe(false);
    expect(choicePointsTooHigh({ ...policyOf(base()), rightPoints: 100.5 })).toBe(true);
    expect(pointsValid(33.33)).toBe(true);
    expect(pointsValid(33.333)).toBe(false);
    expect(pointsValid(-1)).toBe(false);
    const single = rubric("MC_READING_SINGLE", ["READING"], { objectiveRule: rule({ code: "SINGLE_CHOICE" }) });
    const scores = parametersFromRubrics([single]);
    scores.taskTypes.MC_READING_SINGLE.objectiveRule = { rightScore: 40, wrongScore: 60 };
    expect(parametersLookValid(scores, [single])).toBe(false);
    scores.taskTypes.MC_READING_SINGLE.objectiveRule = { rightScore: 90, wrongScore: 10 };
    expect(parametersLookValid(scores, [single])).toBe(true);
  });

  it("a diff line names the rule setting and reads an absent value as the default", () => {
    const line = describeChange({ path: "taskTypes.MC_READING_MULTIPLE.objectiveRule.credit", beforeValue: null,
      afterValue: "\"ALL_OR_NOTHING\"" }, new Map(), T);
    expect(line).toEqual({ taskType: "MC_READING_MULTIPLE", what: `${T.objectiveRule} · ${T.fieldcredit}`,
      before: T.creditPARTIAL, after: T.creditALL_OR_NOTHING });
    const penalty = describeChange({ path: "taskTypes.MC_READING_MULTIPLE.objectiveRule.wrongPoints", beforeValue: null,
      afterValue: "0" }, new Map(), T);
    expect(penalty.what).toBe(`${T.objectiveRule} · ${T.changewrongPoints}`);
    expect([penalty.before, penalty.after]).toEqual(["100", "0"]);
    const points = describeChange({ path: "taskTypes.RE_ORDER_PARAGRAPHS.objectiveRule.rightPoints", beforeValue: null,
      afterValue: "80" }, new Map(), T);
    expect(points).toMatchObject({ what: `${T.objectiveRule} · ${T.changerightPoints}`, before: "100", after: "80" });
  });
});

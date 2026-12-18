import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type {
  ScoreSimulationResponse,
  ScoreTemplateItemResponse,
  ScoreTemplateResponse,
  SkillExplanationResponse,
} from "@pte/api-client";
import { SkillCalculationSteps } from "../../../../features/scoringsimulator/components/_SkillCalculationSteps";
import { SkillScoreCards } from "../../../../features/scoringsimulator/components/_SkillScoreCards";
import { SKILL_SIMULATOR_TEXT } from "../../../../features/scoringsimulator/constants";
import {
  defaultTemplate,
  exampleInputs,
  parseAverage,
  skillSimulationRequest,
  templateTaskTypes,
} from "../../../../features/scoringsimulator/skillSimulatorState";

const template = (publicId: string, status: string, items: Partial<ScoreTemplateItemResponse>[] = []): ScoreTemplateResponse => ({
  publicId, code: publicId, version: 1, name: publicId, status, rejectionReason: null, templatePolicy: "STANDARD_PTE",
  rubricVersionPublicId: null,
  items: items.map((item) => ({ taskType: null, taskTypeKey: "", section: "SPEAKING", sequence: 1, minCount: 1, maxCount: 1,
    prepSeconds: 0, responseSeconds: 0, scoringMethod: "AI_SPEECH", overallWeight: 0, speakingWeight: 0, writingWeight: 0,
    readingWeight: 0, listeningWeight: 0, ...item })),
});

const T = SKILL_SIMULATOR_TEXT.vi;
const name = (code: string): string => code;
const EXPRESSION = "10 + 80 * (SUM(w * avg / 100) / SUM(w))";
const reading: SkillExplanationResponse = {
  skill: "READING", score: 83, sufficientData: true, weightedSum: null, totalWeight: 11, ratio: null,
  scaledScore: 82.727272, scaleMin: 10, scaleMax: 90, terms: [
    { taskType: "READ_ALOUD", weight: 5, average: 80, contribution: null, excluded: false },
    { taskType: "FILL_IN_THE_BLANKS_DROPDOWN", weight: 6, average: 100, contribution: null, excluded: false },
    { taskType: "RE_ORDER_PARAGRAPHS", weight: 2, average: null, contribution: null, excluded: true },
  ],
  sums: [
    { expression: "w * avg / 100", total: 10, values: [
      { taskType: "READ_ALOUD", weight: 5, average: 80, value: 4 },
      { taskType: "FILL_IN_THE_BLANKS_DROPDOWN", weight: 6, average: 100, value: 6 },
    ] },
    { expression: "w", total: 11, values: [
      { taskType: "READ_ALOUD", weight: 5, average: 80, value: 5 },
      { taskType: "FILL_IN_THE_BLANKS_DROPDOWN", weight: 6, average: 100, value: 6 },
    ] },
  ],
};

describe("skill simulator inputs", () => {
  const blueprint = template("t1", "ACTIVE", [
    { taskTypeKey: "WRITE_ESSAY", writingWeight: 10, overallWeight: 4 },
    { taskTypeKey: "READ_ALOUD", speakingWeight: 8, readingWeight: 5 },
    { taskTypeKey: "READ_ALOUD", speakingWeight: 8, readingWeight: 5 },
  ]);

  it("lists each task type once with the skills its weights count it toward", () => {
    expect(templateTaskTypes(blueprint)).toEqual([
      { taskType: "WRITE_ESSAY", skills: ["WRITING"] },
      { taskType: "READ_ALOUD", skills: ["SPEAKING", "READING"] },
    ]);
  });

  it("sends only the task types that have a score, and nothing while one is invalid", () => {
    expect(skillSimulationRequest("t1", { WRITE_ESSAY: "62,5", READ_ALOUD: "" }))
      .toEqual({ templatePublicId: "t1", taskTypeAverages: { WRITE_ESSAY: 62.5 } });
    expect(skillSimulationRequest("t1", { WRITE_ESSAY: "101" })).toBeNull();
    expect(skillSimulationRequest("t1", { WRITE_ESSAY: " " })).toBeNull();
    expect(parseAverage("abc")).toBeUndefined();
  });

  it("starts from the active template filled with the example score", () => {
    expect(defaultTemplate([template("d", "DRAFT"), blueprint])?.publicId).toBe("t1");
    expect(exampleInputs(templateTaskTypes(blueprint))).toEqual({ WRITE_ESSAY: "70", READ_ALOUD: "70" });
  });
});

describe("skill calculation steps", () => {
  const render = (skill: SkillExplanationResponse): string => renderToStaticMarkup(
    <LocaleProvider>
      <SkillCalculationSteps skill={skill} skillName="Đọc" expression={EXPRESSION} roundingName="Half-up"
        taskTypeName={name} text={T} />
    </LocaleProvider>,
  );

  it("writes out each Σ, the totals in the formula and the rounding, and names the unscored task type", () => {
    const html = render(reading);
    expect(html).toContain("Σ(w × avg ÷ 100)");
    expect(html).toContain("5 × 80 ÷ 100 = 4");
    expect(html).toContain(T.stepExcluded);
    expect(html).toContain("Tổng = 10");
    expect(html).toContain("Tổng = 11");
    expect(html).toContain("10 + 80 × (10 ÷ 11) = 82,7273");
    expect(html).toContain("82,7273 → 83");
    expect(html).toContain("Đọc = 83");
  });

  it("works Overall out as the mean of the four skills", () => {
    const html = render({ ...reading, skill: "OVERALL", terms: [], sums: [], score: 68, scaledScore: 68,
      inputs: { SPEAKING: 66, WRITING: 71, READING: 70, LISTENING: 65 } });
    expect(html).toContain("(66 + 71 + 70 + 65) ÷ 4 = 68");
    expect(html).toContain(T.stepMean);
  });

  it("says why there is no score", () => {
    const none = reading.terms.map((term) => ({ ...term, average: null, excluded: true }));
    const unscored = render({ ...reading, score: null, sufficientData: false, scaledScore: null, terms: none, sums: [] });
    expect(unscored).toContain(T.stepInsufficient);
    expect(unscored).not.toContain("→");
    expect(render({ ...reading, score: null, sufficientData: false, scaledScore: null })).toContain(T.stepUndefined);
  });
});

it("shows each score on its own scale and explains when a template has no Overall", () => {
  const result: ScoreSimulationResponse = { templatePublicId: "t1", templateName: "PTE", templateVersion: 1,
    skills: [{ ...reading, scaleMax: 200 }], overall: null,
    formulaVersionNo: 2, formulaExpression: EXPRESSION, formulaRounding: "HALF_DOWN" };
  const html = renderToStaticMarkup(<LocaleProvider><SkillScoreCards result={result} taskTypeName={name} text={T} /></LocaleProvider>);
  expect(html).toContain("/ 200");
  expect(html).not.toContain("/ 90");
  expect(html).toContain(T.noOverall);
});

it("sends a chosen formula version and leaves the field out for the active one", () => {
  expect(skillSimulationRequest("t1", { WRITE_ESSAY: "50" }, "v2"))
    .toEqual({ templatePublicId: "t1", taskTypeAverages: { WRITE_ESSAY: 50 }, formulaVersionPublicId: "v2" });
  expect(skillSimulationRequest("t1", { WRITE_ESSAY: "50" }, "")).not.toHaveProperty("formulaVersionPublicId");
});

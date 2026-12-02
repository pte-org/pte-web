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
const reading: SkillExplanationResponse = {
  skill: "READING", score: 83, sufficientData: true, weightedSum: 10, totalWeight: 11, ratio: 0.9090909,
  scaledScore: 82.727272, terms: [
    { taskType: "READ_ALOUD", weight: 5, average: 80, contribution: 4, excluded: false },
    { taskType: "FILL_IN_THE_BLANKS_DROPDOWN", weight: 6, average: 100, contribution: 6, excluded: false },
    { taskType: "RE_ORDER_PARAGRAPHS", weight: 2, average: null, contribution: null, excluded: true },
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
    <LocaleProvider><SkillCalculationSteps skill={skill} skillName="Đọc" taskTypeName={name} text={T} /></LocaleProvider>,
  );

  it("writes out every operation with the server's chain and leaves out the unscored task type", () => {
    const html = render(reading);
    expect(html).toContain("5 × 80 ÷ 100 = 4");
    expect(html).toContain(T.stepExcluded);
    expect(html).toContain("4 + 6 = 10");
    expect(html).toContain("5 + 6 = 11");
    expect(html).toContain("10 ÷ 11 = 0,9091");
    expect(html).toContain("10 + 80 × 0,9091 = 82,7273");
    expect(html).toContain("82,7273 → 83");
    expect(html).toContain("Đọc = 83 / 90");
  });

  it("says why a skill without any scored task type has no score", () => {
    const html = render({ ...reading, score: null, sufficientData: false, ratio: null, scaledScore: null });
    expect(html).toContain(T.stepInsufficient);
    expect(html).not.toContain(T.stepRound);
  });
});

it("shows Overall first and explains when a template has none", () => {
  const result: ScoreSimulationResponse = { templatePublicId: "t1", templateName: "PTE", templateVersion: 1,
    skills: [reading], overall: null };
  const html = renderToStaticMarkup(<LocaleProvider><SkillScoreCards result={result} taskTypeName={name} text={T} /></LocaleProvider>);
  expect(html).toContain("83");
  expect(html).toContain(T.noOverall);
});

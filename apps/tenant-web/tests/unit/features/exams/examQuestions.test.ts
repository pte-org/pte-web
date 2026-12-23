import { describe, expect, it } from "vitest";
import type { ExamCompositionResponse, ExamPreviewItem } from "@pte/api-client";
import {
  buildCefrMatrix,
  filterQuestions,
  groupFallbacks,
  NO_FILTERS,
  splitAtGaps,
  wholePercents,
  UNCLASSIFIED,
} from "../../../../features/exams/utils/examQuestions";

const item = (orderIndex: number, over: Partial<ExamPreviewItem> = {}): ExamPreviewItem =>
  ({
    orderIndex,
    snapshotItemPublicId: `item-${orderIndex}`,
    sourceQuestionPublicId: `q-${orderIndex}`,
    section: "READING",
    taskType: "MC_READING_SINGLE",
    title: "Question",
    promptText: "Prompt",
    options: [],
    cefrLevel: "B1",
    issues: [],
    ...over,
  }) as ExamPreviewItem;

const composition = (over: Partial<ExamCompositionResponse> = {}): ExamCompositionResponse => ({
  cefrTarget: { B1: 50, B2: 50 },
  cefrQuotaBySkill: { READING: { B1: 1, B2: 1 } },
  cefrFallbacks: [],
  totalSeconds: null,
  repeatedQuestions: null,
  template: null,
  customCefrMix: false,
  ...over,
});

describe("buildCefrMatrix", () => {
  it("counts a question that replaced another level once", () => {
    const matrix = buildCefrMatrix([item(0), item(1)], composition());

    expect(matrix.levels).toEqual(["B1", "B2"]);
    expect(matrix.rows[0].cells).toEqual([
      { level: "B1", actual: 2, quota: 1 },
      { level: "B2", actual: 0, quota: 1 },
    ]);
    expect(matrix.offPlan).toBe(1);
  });

  it("sets the share of each level beside the template's", () => {
    const { shares } = buildCefrMatrix(
      [item(0), item(1), item(2, { cefrLevel: "C1" })],
      composition(),
    );

    expect(shares).toEqual([
      { level: "B1", actual: 67, target: 50 },
      { level: "B2", actual: 0, target: 50 },
      { level: "C1", actual: 33, target: 0 },
    ]);
  });

  it("only counts questions without a level, since a template never asks for them", () => {
    const matrix = buildCefrMatrix([item(0, { cefrLevel: null })], composition());

    expect(matrix.rows[0].cells.at(-1)).toEqual({ level: UNCLASSIFIED, actual: 1, quota: null });
    expect(matrix.shares.at(-1)).toEqual({ level: UNCLASSIFIED, actual: 100, target: null });
    expect(matrix.offPlan).toBe(2);
  });

  it("shows only the actual spread without a stored plan", () => {
    const matrix = buildCefrMatrix([item(0, { cefrLevel: null })], null);

    expect(matrix.hasPlan).toBe(false);
    expect(matrix.offPlan).toBe(0);
    expect(matrix.rows[0].cells).toEqual([{ level: UNCLASSIFIED, actual: 1, quota: null }]);
  });
});

describe("filterQuestions", () => {
  const items = [
    item(0),
    item(1, { section: "SPEAKING", cefrLevel: "B2", issues: ["NO_ANSWER"] }),
    item(11, { promptText: "Has 1 inside" }),
  ];
  const numbers = (filters: Partial<typeof NO_FILTERS>): number[] =>
    filterQuestions(items, { ...NO_FILTERS, ...filters }, (id) => id === "q-0").map(
      (found) => found.orderIndex + 1,
    );

  it("narrows by skill, level and status", () => {
    expect(numbers({})).toEqual([1, 2, 12]);
    expect(numbers({ skill: "SPEAKING", cefr: "B2" })).toEqual([2]);
    expect(numbers({ status: "ISSUES" })).toEqual([2]);
    expect(numbers({ status: "REPORTED" })).toEqual([1]);
  });

  it("reads a number as a question number and anything else as text", () => {
    expect(numbers({ search: "#1" })).toEqual([1]);
    expect(numbers({ search: "inside" })).toEqual([12]);
  });
});

it("rounds shares so that they add up to 100", () => {
  expect(wholePercents([1, 1, 1])).toEqual([34, 33, 33]);
  expect(wholePercents([0, 0])).toEqual([0, 0]);
});

it("groups identical level replacements", () => {
  const fallback = { taskTypeKey: "READ_ALOUD", wanted: "C1", used: "B2" };
  expect(groupFallbacks(composition({ cefrFallbacks: [fallback, fallback] }))).toEqual([
    { ...fallback, count: 2 },
  ]);
});

it("splits a passage at both gap styles", () => {
  expect(splitAtGaps("a {{0}} b ____ c")).toEqual(["a ", " b ", " c"]);
});

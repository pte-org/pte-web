import { describe, expect, it } from "vitest";
import type { QuestionGenerationPreset, QuestionGenerationQuotaResponse } from "@pte/api-client";
import {
  applyPreset,
  isPresetActive,
  estimateSeconds,
  newRow,
  resolveSubmitMode,
  selectionTotal,
  toBatchRequest,
  toSingleJobRequest,
  updateRow,
  validateSelection,
  type GenerationSelection,
} from "../../../../features/questiongeneration/utils/generationSelection";

/** A small active template: 2 speaking types, 1 writing, 1 reading, 1 listening. */
const TEMPLATE: QuestionGenerationPreset[] = [
  { taskType: "READ_ALOUD", section: "SPEAKING", maxCount: 7 },
  { taskType: "REPEAT_SENTENCE", section: "SPEAKING", maxCount: 11 },
  { taskType: "WRITE_ESSAY", section: "WRITING", maxCount: 2 },
  { taskType: "MC_READING_SINGLE", section: "READING", maxCount: 2 },
  { taskType: "WRITE_FROM_DICTATION", section: "LISTENING", maxCount: 3 },
];
const SUPPORTED = new Set(TEMPLATE.map((preset) => preset.taskType));
const empty = (): GenerationSelection => ({
  pool: "PRACTICE",
  defaultCefr: "B2",
  rows: [],
});
const withRows = (...rows: GenerationSelection["rows"]): GenerationSelection => ({
  ...empty(),
  rows,
});
const limited = (
  patch: Partial<QuestionGenerationQuotaResponse> = {},
): QuestionGenerationQuotaResponse => ({
  usedToday: 0,
  dailyLimit: 100,
  remaining: 100,
  unlimited: false,
  scope: "USER",
  ...patch,
});
const UNLIMITED: QuestionGenerationQuotaResponse = {
  usedToday: 70,
  dailyLimit: 0,
  remaining: null,
  unlimited: true,
  scope: null,
};

describe("resolveSubmitMode (U1)", () => {
  it("keeps the in-form preview for one item of the editor's own task type", () => {
    expect(resolveSubmitMode(withRows(newRow("WRITE_ESSAY", "WRITING", "B2")), "WRITE_ESSAY")).toBe(
      "single",
    );
  });

  it("uses a batch for another type, two items or two types", () => {
    expect(resolveSubmitMode(withRows(newRow("READ_ALOUD", "SPEAKING", "B2")), "WRITE_ESSAY")).toBe(
      "batch",
    );
    expect(
      resolveSubmitMode(withRows(newRow("WRITE_ESSAY", "WRITING", "B2", 2)), "WRITE_ESSAY"),
    ).toBe("batch");
    expect(
      resolveSubmitMode(
        withRows(newRow("WRITE_ESSAY", "WRITING", "B2"), newRow("READ_ALOUD", "SPEAKING", "B2")),
        "WRITE_ESSAY",
      ),
    ).toBe("batch");
  });

  it("keeps the preview for one item when the form has no task type yet", () => {
    expect(resolveSubmitMode(withRows(newRow("READ_ALOUD", "SPEAKING", "B2")), undefined)).toBe(
      "single",
    );
  });
});

describe("presets", () => {
  it("Full 1 exam equals the active template exactly", () => {
    const result = applyPreset(empty(), TEMPLATE, "FULL", SUPPORTED);
    expect(result.rows.map((row) => [row.taskType, row.count])).toEqual(
      TEMPLATE.map((preset) => [preset.taskType, preset.maxCount]),
    );
  });

  it("fills one exam's worth (no number of exams) and stays editable", () => {
    const result = applyPreset(empty(), TEMPLATE, "FULL", SUPPORTED);
    expect(selectionTotal(result)).toBe(25);
    expect(
      updateRow(result, "WRITE_ESSAY", { count: 1 }).rows.find(
        (row) => row.taskType === "WRITE_ESSAY",
      )?.count,
    ).toBe(1);
  });

  it("a skill preset replaces only that skill's rows", () => {
    const start = withRows(newRow("WRITE_ESSAY", "WRITING", "B2", 9));
    const result = applyPreset(start, TEMPLATE, "SPEAKING", SUPPORTED);
    expect(result.rows.map((row) => [row.taskType, row.count])).toEqual([
      ["WRITE_ESSAY", 9],
      ["READ_ALOUD", 7],
      ["REPEAT_SENTENCE", 11],
    ]);
  });

  it("a second click on an applied skill preset unticks only that skill", () => {
    const full = applyPreset(empty(), TEMPLATE, "FULL", SUPPORTED);
    expect(isPresetActive(full, TEMPLATE, "SPEAKING", SUPPORTED)).toBe(true);
    const result = applyPreset(full, TEMPLATE, "SPEAKING", SUPPORTED);
    expect(result.rows.some((row) => row.section === "SPEAKING")).toBe(
      false,
    );
    expect(result.rows.length).toBeGreaterThan(0);
  });

  it("lights a preset only while the table holds its counts, not just its task types", () => {
    const full = applyPreset(empty(), TEMPLATE, "FULL", SUPPORTED);
    expect(isPresetActive(full, TEMPLATE, "FULL", SUPPORTED)).toBe(true);
    const evenly = withRows(...TEMPLATE.map((preset) => newRow(preset.taskType, preset.section, "B2", 6)));
    expect(isPresetActive(evenly, TEMPLATE, "FULL", SUPPORTED)).toBe(false);
    expect(isPresetActive(evenly, TEMPLATE, "SPEAKING", SUPPORTED)).toBe(false);
  });

  it("a second click on an applied Full preset clears the selection", () => {
    const full = applyPreset(empty(), TEMPLATE, "FULL", SUPPORTED);
    const result = applyPreset(full, TEMPLATE, "FULL", SUPPORTED);
    expect(result.rows).toEqual([]);
    expect(isPresetActive(empty(), TEMPLATE, "FULL", SUPPORTED)).toBe(false);
  });

  it("skips task types the generator does not support", () => {
    const result = applyPreset(empty(), TEMPLATE, "FULL", new Set(["READ_ALOUD"]));
    expect(result.rows.map((row) => row.taskType)).toEqual(["READ_ALOUD"]);
  });
});

describe("validateSelection", () => {
  it("accepts a total above 500 when the daily allowance covers it", () => {
    expect(
      validateSelection(
        withRows(newRow("READ_ALOUD", "SPEAKING", "B2", 99), newRow("WRITE_ESSAY", "WRITING", "B2", 900)),
        limited({ remaining: 1000 }),
      ),
    ).toBeNull();
  });

  it("checks the server's remaining allowance, not dailyLimit - usedToday", () => {
    expect(
      validateSelection(
        withRows(newRow("READ_ALOUD", "SPEAKING", "B2", 6)),
        limited({ remaining: 5 }),
      ),
    ).toBe("OVER_QUOTA");
  });

  it("applies only the cap when unlimited", () => {
    expect(
      validateSelection(withRows(newRow("READ_ALOUD", "SPEAKING", "B2", 70)), UNLIMITED),
    ).toBeNull();
  });

  it("needs a ticked type, positive counts and valid topics", () => {
    expect(validateSelection(empty(), UNLIMITED)).toBe("EMPTY");
    expect(validateSelection(withRows(newRow("READ_ALOUD", "SPEAKING", "B2", 0)), UNLIMITED)).toBe(
      "COUNT",
    );
    expect(
      validateSelection(
        withRows({ ...newRow("READ_ALOUD", "SPEAKING", "B2"), topicText: "bad <tag>" }),
        UNLIMITED,
      ),
    ).toBe("TOPICS");
  });
});

describe("requests", () => {
  it("two types of 10 and 20 make one batch of two rows, 30 questions", () => {
    const selection = withRows(
      { ...newRow("READ_ALOUD", "SPEAKING", "B2", 10), topicText: "climate" },
      newRow("DESCRIBE_IMAGE", "SPEAKING", "C1", 20),
    );
    const request = toBatchRequest(
      updateRow(selection, "DESCRIBE_IMAGE", { imageKind: "CHART", topicText: "cities" }),
    );
    expect(request).toEqual({
      pool: "PRACTICE",
      rows: [
        {
          taskType: "READ_ALOUD",
          cefrLevel: "B2",
          count: 10,
          topicHints: ["climate"],
          imageKind: null,
        },
        {
          taskType: "DESCRIBE_IMAGE",
          cefrLevel: "C1",
          count: 20,
          topicHints: ["cities"],
          imageKind: "CHART",
        },
      ],
    });
  });

  it("regression: the single preview job saves nothing", () => {
    expect(toSingleJobRequest(withRows(newRow("WRITE_ESSAY", "WRITING", "B2")))).toEqual({
      taskType: "WRITE_ESSAY",
      cefrLevel: "B2",
      pool: "PRACTICE",
      topicHint: null,
      count: 1,
      saveQuestions: false,
    });
  });

  it("estimates the sequential run from each type's seconds per item", () => {
    const selection = withRows(
      newRow("READ_ALOUD", "SPEAKING", "B2", 10),
      newRow("UNKNOWN", "SPEAKING", "B2", 1),
    );
    const types = [
      {
        taskType: "READ_ALOUD",
        section: "SPEAKING",
        needsAudio: false,
        needsImage: false,
        estimatedSecondsPerItem: 45,
      },
    ];
    expect(estimateSeconds(selection, types)).toBe(450 + 60);
  });
});

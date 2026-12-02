import { describe, expect, it } from "vitest";
import type { ApplicationQuestion } from "@pte/api-client";
import {
  EMPTY_QUESTION_DRAFT,
  OPTION_LABEL_MAX,
  draftFromQuestion,
  toQuestionRequest,
  validateQuestionDraft,
  type QuestionDraft,
} from "../../../../features/commercialization/applicationQuestionForm";

const draft = (overrides: Partial<QuestionDraft>): QuestionDraft => ({
  ...EMPTY_QUESTION_DRAFT,
  promptVi: "Tổ chức thành lập năm nào?",
  promptEn: "What year was it founded?",
  ...overrides,
});

describe("validateQuestionDraft", () => {
  it("accepts a question with both texts", () => {
    expect(validateQuestionDraft(draft({}))).toEqual({});
  });

  it("needs the question in both languages", () => {
    expect(validateQuestionDraft(draft({ promptVi: "  ", promptEn: "" }))).toEqual({
      promptVi: "PROMPT_VI_REQUIRED",
      promptEn: "PROMPT_EN_REQUIRED",
    });
  });

  it("limits each text to 500 characters", () => {
    expect(validateQuestionDraft(draft({ promptEn: "a".repeat(500) }))).toEqual({});
    expect(validateQuestionDraft(draft({ promptEn: "a".repeat(501) }))).toEqual({ promptEn: "PROMPT_TOO_LONG" });
  });

  it("checks the bounds of a number question", () => {
    expect(validateQuestionDraft(draft({ questionType: "NUMBER", minValue: "0", maxValue: "1000" }))).toEqual({});
    expect(validateQuestionDraft(draft({ questionType: "NUMBER", minValue: "", maxValue: "" }))).toEqual({});
    expect(validateQuestionDraft(draft({ questionType: "NUMBER", minValue: "10", maxValue: "5" }))).toEqual({
      minValue: "RANGE_INVALID",
    });
    expect(validateQuestionDraft(draft({ questionType: "NUMBER", minValue: "1.5", maxValue: "x" }))).toEqual({
      minValue: "RANGE_NOT_WHOLE",
      maxValue: "RANGE_NOT_WHOLE",
    });
  });

  it("ignores bounds left over from a number question once the type changes", () => {
    expect(validateQuestionDraft(draft({ questionType: "TEXT", minValue: "10", maxValue: "5" }))).toEqual({});
  });
});

describe("toQuestionRequest", () => {
  it("trims the texts and turns bounds into numbers for a number question", () => {
    expect(
      toQuestionRequest(draft({ promptVi: " Bao nhiêu? ", questionType: "NUMBER", minValue: " 0 ", maxValue: "" })),
    ).toEqual({
      promptVi: "Bao nhiêu?",
      promptEn: "What year was it founded?",
      questionType: "NUMBER",
      minValue: 0,
      maxValue: null,
      required: true,
      active: true,
      options: [],
    });
  });

  it("sends no bounds for any other type", () => {
    const request = toQuestionRequest(draft({ questionType: "YEAR", minValue: "1", maxValue: "9" }));
    expect(request.minValue).toBeNull();
    expect(request.maxValue).toBeNull();
  });
});

describe("draftFromQuestion", () => {
  it("turns a stored question into editable text, an empty box meaning no limit", () => {
    const question: ApplicationQuestion = {
      publicId: "q-1",
      promptVi: "VI",
      promptEn: "EN",
      questionType: "NUMBER",
      minValue: 0,
      maxValue: null,
      required: false,
      active: true,
      sortOrder: 3,
      options: [],
    };
    expect(draftFromQuestion(question)).toEqual({
      promptVi: "VI",
      promptEn: "EN",
      questionType: "NUMBER",
      minValue: "0",
      maxValue: "",
      required: false,
      active: true,
      options: [],
    });
  });
});

describe("a single-choice question", () => {
  const option = (labelVi: string, labelEn: string, value: string | null = null) => ({ value, labelVi, labelEn });
  const choice = (options: ReturnType<typeof option>[]): QuestionDraft => draft({ questionType: "SINGLE_CHOICE", options });

  it("needs between two and ten options", () => {
    expect(validateQuestionDraft(choice([option("A", "A"), option("B", "B")]))).toEqual({});
    expect(validateQuestionDraft(choice([option("A", "A")]))).toEqual({ options: "OPTIONS_COUNT" });
    expect(validateQuestionDraft(choice([]))).toEqual({ options: "OPTIONS_COUNT" });
    const eleven = Array.from({ length: 11 }, (_, index) => option(`V${index}`, `E${index}`));
    expect(validateQuestionDraft(choice(eleven))).toEqual({ options: "OPTIONS_COUNT" });
  });

  it("needs a label in both languages for every option", () => {
    expect(validateQuestionDraft(choice([option("A", ""), option("B", "B")]))).toEqual({ options: "OPTION_LABEL_REQUIRED" });
    expect(validateQuestionDraft(choice([option("  ", "A"), option("B", "B")]))).toEqual({ options: "OPTION_LABEL_REQUIRED" });
  });

  it("limits a label to 80 characters", () => {
    const long = "a".repeat(OPTION_LABEL_MAX + 1);
    expect(validateQuestionDraft(choice([option(long, "A"), option("B", "B")]))).toEqual({ options: "OPTION_LABEL_TOO_LONG" });
  });

  it("tells options apart by their label, ignoring case and spacing", () => {
    expect(validateQuestionDraft(choice([option("Nhỏ", "A"), option(" nhỏ ", "B")]))).toEqual({ options: "OPTIONS_NOT_UNIQUE" });
  });

  it("is not asked for options when it is another kind of question", () => {
    expect(validateQuestionDraft(draft({ questionType: "TEXT", options: [] }))).toEqual({});
  });

  it("sends trimmed options, keeping the value of one that exists and none for a new one", () => {
    const request = toQuestionRequest(choice([option(" Nhỏ ", " Small ", "small"), option("Lớn", "Large")]));

    expect(request.options).toEqual([
      { value: "small", labelVi: "Nhỏ", labelEn: "Small" },
      { value: null, labelVi: "Lớn", labelEn: "Large" },
    ]);
  });

  it("sends no options for any other kind, even leftovers from a changed type", () => {
    expect(toQuestionRequest(draft({ questionType: "TEXT", options: [option("A", "A")] })).options).toEqual([]);
  });

  it("is edited from the options it already has", () => {
    const stored = { value: "small", labelVi: "Nhỏ", labelEn: "Small" };
    const question = {
      publicId: "q",
      promptVi: "Quy mô",
      promptEn: "Scale",
      questionType: "SINGLE_CHOICE" as const,
      minValue: null,
      maxValue: null,
      required: true,
      active: true,
      sortOrder: 1,
      options: [stored],
    };

    expect(draftFromQuestion(question).options).toEqual([stored]);
    expect(draftFromQuestion(question).options[0]).not.toBe(stored);
  });
});

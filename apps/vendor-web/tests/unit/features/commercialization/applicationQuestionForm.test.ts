import { describe, expect, it } from "vitest";
import type { ApplicationQuestion } from "@pte/api-client";
import {
  EMPTY_QUESTION_DRAFT,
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
    };
    expect(draftFromQuestion(question)).toEqual({
      promptVi: "VI",
      promptEn: "EN",
      questionType: "NUMBER",
      minValue: "0",
      maxValue: "",
      required: false,
      active: true,
    });
  });
});

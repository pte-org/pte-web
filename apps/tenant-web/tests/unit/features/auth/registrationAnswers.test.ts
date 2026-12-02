import { describe, expect, it } from "vitest";
import type { PublicApplicationQuestion } from "@pte/api-client";
import {
  answerErrorKeyForReason,
  currentYearInVietnam,
  filterAnswerInput,
  validateAnswer,
  validateAnswers,
} from "@/features/auth/registrationAnswers";

const YEAR_NOW = 2026;

const question = (overrides: Partial<PublicApplicationQuestion>): PublicApplicationQuestion => ({
  publicId: "q-1",
  promptVi: "Câu hỏi",
  promptEn: "Question",
  questionType: "TEXT",
  minValue: null,
  maxValue: null,
  required: true,
  options: [],
  ...overrides,
});

describe("validateAnswer", () => {
  it("asks for a required answer and lets an optional one stay empty", () => {
    expect(validateAnswer(question({ required: true }), "   ", YEAR_NOW)).toBe("answerRequired");
    expect(validateAnswer(question({ required: false }), "   ", YEAR_NOW)).toBeNull();
  });

  it("limits text to 500 characters and long text to 2000", () => {
    expect(validateAnswer(question({ questionType: "TEXT" }), "a".repeat(500), YEAR_NOW)).toBeNull();
    expect(validateAnswer(question({ questionType: "TEXT" }), "a".repeat(501), YEAR_NOW)).toBe("answerTooLong");
    expect(validateAnswer(question({ questionType: "LONG_TEXT" }), "a".repeat(2000), YEAR_NOW)).toBeNull();
    expect(validateAnswer(question({ questionType: "LONG_TEXT" }), "a".repeat(2001), YEAR_NOW)).toBe("answerTooLong");
  });

  it("accepts a whole number inside the bounds and rejects anything else", () => {
    const number = question({ questionType: "NUMBER", minValue: 0, maxValue: 1000 });
    expect(validateAnswer(number, "250", YEAR_NOW)).toBeNull();
    expect(validateAnswer(number, "0", YEAR_NOW)).toBeNull();
    expect(validateAnswer(number, "1000", YEAR_NOW)).toBeNull();
    expect(validateAnswer(number, "abc", YEAR_NOW)).toBe("answerNotANumber");
    expect(validateAnswer(number, "12.5", YEAR_NOW)).toBe("answerNotANumber");
    expect(validateAnswer(number, "1e3", YEAR_NOW)).toBe("answerNotANumber");
    expect(validateAnswer(number, "-1", YEAR_NOW)).toBe("answerOutOfRange");
    expect(validateAnswer(number, "1001", YEAR_NOW)).toBe("answerOutOfRange");
  });

  it("does not bound a number question that has no limits", () => {
    expect(validateAnswer(question({ questionType: "NUMBER" }), "-5", YEAR_NOW)).toBeNull();
  });

  it("accepts a year from 1900 to the current year only", () => {
    const year = question({ questionType: "YEAR" });
    expect(validateAnswer(year, "1900", YEAR_NOW)).toBeNull();
    expect(validateAnswer(year, "2026", YEAR_NOW)).toBeNull();
    expect(validateAnswer(year, "1899", YEAR_NOW)).toBe("answerInvalidYear");
    expect(validateAnswer(year, "2027", YEAR_NOW)).toBe("answerInvalidYear");
    expect(validateAnswer(year, "hai nghìn", YEAR_NOW)).toBe("answerInvalidYear");
  });

  it("accepts an http or https link with a dotted host", () => {
    const url = question({ questionType: "URL" });
    expect(validateAnswer(url, "https://example.edu.vn/trang-chu", YEAR_NOW)).toBeNull();
    expect(validateAnswer(url, "http://example.com", YEAR_NOW)).toBeNull();
    expect(validateAnswer(url, "example.com", YEAR_NOW)).toBe("answerInvalidUrl");
    expect(validateAnswer(url, "ftp://example.com", YEAR_NOW)).toBe("answerInvalidUrl");
    expect(validateAnswer(url, "javascript:alert(1)", YEAR_NOW)).toBe("answerInvalidUrl");
    expect(validateAnswer(url, "https://localhost", YEAR_NOW)).toBe("answerInvalidUrl");
    expect(validateAnswer(url, "https://exa mple.com", YEAR_NOW)).toBe("answerInvalidUrl");
  });
});

describe("validateAnswers", () => {
  it("reports every failing question by id and nothing for the good ones", () => {
    const questions = [
      question({ publicId: "year", questionType: "YEAR" }),
      question({ publicId: "text", questionType: "TEXT" }),
      question({ publicId: "link", questionType: "URL", required: false }),
    ];
    expect(validateAnswers(questions, { year: "1800", text: "ok" }, YEAR_NOW)).toEqual({
      year: "answerInvalidYear",
    });
  });
});

describe("answerErrorKeyForReason", () => {
  it("maps the server's reason codes and ignores unknown ones", () => {
    expect(answerErrorKeyForReason("REQUIRED")).toBe("answerRequired");
    expect(answerErrorKeyForReason("OUT_OF_RANGE")).toBe("answerOutOfRange");
    expect(answerErrorKeyForReason("SOMETHING_NEW")).toBeNull();
  });
});

describe("currentYearInVietnam", () => {
  it("is already the new year in Vietnam while UTC is still in the old one", () => {
    expect(currentYearInVietnam(new Date("2026-12-31T20:00:00Z"))).toBe(2027);
    expect(currentYearInVietnam(new Date("2026-12-31T16:59:00Z"))).toBe(2026);
  });
});

describe("filterAnswerInput", () => {
  it("keeps a year to four digits", () => {
    expect(filterAnswerInput("YEAR", "20a15")).toBe("2015");
    expect(filterAnswerInput("YEAR", "201599")).toBe("2015");
    expect(filterAnswerInput("YEAR", "năm")).toBe("");
  });

  it("keeps a number to digits, allowing a leading minus", () => {
    expect(filterAnswerInput("NUMBER", "2,5 0")).toBe("250");
    expect(filterAnswerInput("NUMBER", "-12")).toBe("-12");
    expect(filterAnswerInput("NUMBER", "1-2")).toBe("12");
    expect(filterAnswerInput("NUMBER", "12.5")).toBe("125");
  });

  it("leaves every other kind exactly as typed", () => {
    expect(filterAnswerInput("TEXT", " Trung tâm 123 ")).toBe(" Trung tâm 123 ");
    expect(filterAnswerInput("URL", "https://a.vn")).toBe("https://a.vn");
    expect(filterAnswerInput("LONG_TEXT", "a\nb")).toBe("a\nb");
  });
});

describe("a single-choice answer", () => {
  const choice = question({
    questionType: "SINGLE_CHOICE",
    options: [
      { value: "small", labelVi: "Nhỏ", labelEn: "Small" },
      { value: "large", labelVi: "Lớn", labelEn: "Large" },
    ],
  });

  it("must be the value of one of the question's options", () => {
    expect(validateAnswer(choice, "small", YEAR_NOW)).toBeNull();
    expect(validateAnswer(choice, " large ", YEAR_NOW)).toBeNull();
    expect(validateAnswer(choice, "huge", YEAR_NOW)).toBe("answerInvalidChoice");
    expect(validateAnswer(choice, "Nhỏ", YEAR_NOW)).toBe("answerInvalidChoice");
  });

  it("is asked for when required and may stay empty when optional", () => {
    expect(validateAnswer(choice, "", YEAR_NOW)).toBe("answerRequired");
    expect(validateAnswer({ ...choice, required: false }, "", YEAR_NOW)).toBeNull();
  });

  it("is left exactly as chosen by the input filter, and the server's reason has its message", () => {
    expect(filterAnswerInput("SINGLE_CHOICE", "large")).toBe("large");
    expect(answerErrorKeyForReason("INVALID_CHOICE")).toBe("answerInvalidChoice");
  });
});

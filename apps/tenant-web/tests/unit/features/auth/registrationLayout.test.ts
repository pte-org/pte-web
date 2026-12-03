import { describe, expect, it } from "vitest";
import type { ApplicationQuestionType, PublicApplicationQuestion } from "@pte/api-client";
import {
  CHIP_OPTION_LIMIT,
  LONG_LABEL_LENGTH,
  fullWidthQuestionIds,
  placeholderFor,
  promptForDisplay,
  usesChips,
} from "@/features/auth/registrationLayout";
import { REGISTRATION_TEXT_VI } from "@/features/auth/registrationVietnamese";

const question = (id: string, type: ApplicationQuestionType, promptVi = id): PublicApplicationQuestion => ({
  publicId: id,
  promptVi,
  promptEn: promptVi,
  questionType: type,
  minValue: null,
  maxValue: null,
  required: true,
  options: [],
});

const fullIds = (questions: PublicApplicationQuestion[]): string[] =>
  [...fullWidthQuestionIds(questions, (item) => item.promptVi)].sort();

describe("fullWidthQuestionIds", () => {
  it("gives long text and links the whole row, always", () => {
    expect(fullIds([question("long", "LONG_TEXT"), question("link", "URL")])).toEqual(["link", "long"]);
  });

  it("pairs short questions and leaves an even run alone", () => {
    expect(fullIds([question("a", "TEXT"), question("b", "NUMBER"), question("c", "YEAR"), question("d", "TEXT")])).toEqual([]);
  });

  it("stretches the last text box of an odd run so no row ends half empty", () => {
    expect(fullIds([question("a", "NUMBER"), question("b", "YEAR"), question("c", "TEXT")])).toEqual(["c"]);
  });

  it("keeps a lone number or year short instead of stretching a four-digit box across the row", () => {
    expect(fullIds([question("a", "TEXT"), question("b", "TEXT"), question("c", "NUMBER")])).toEqual([]);
    expect(fullIds([question("a", "YEAR")])).toEqual([]);
  });

  it("cuts a run wherever a full-width question comes and counts each run on its own", () => {
    const questions = [
      question("a", "TEXT"),
      question("b", "TEXT"),
      question("c", "TEXT"),
      question("long", "LONG_TEXT"),
      question("d", "TEXT"),
    ];

    expect(fullIds(questions)).toEqual(["c", "d", "long"]);
  });

  it("gives a long label the whole row and starts a new run after it", () => {
    const longLabel = "x".repeat(LONG_LABEL_LENGTH + 1);
    const questions = [question("a", "NUMBER"), question("wide", "TEXT", longLabel), question("b", "NUMBER")];

    expect(fullIds(questions)).toEqual(["wide"]);
    expect(fullIds([question("edge", "TEXT", "x".repeat(LONG_LABEL_LENGTH))])).toEqual(["edge"]);
  });

  it("is empty for no questions", () => {
    expect(fullIds([])).toEqual([]);
  });
});

const choice = (id: string, count: number): PublicApplicationQuestion => ({
  ...question(id, "SINGLE_CHOICE"),
  options: Array.from({ length: count }, (_, index) => ({ value: `v${index}`, labelVi: `V${index}`, labelEn: `E${index}` })),
});

describe("single-choice questions in the layout", () => {
  it("shows a few options as buttons and a long list as a drop-down", () => {
    expect(usesChips(choice("a", 2))).toBe(true);
    expect(usesChips(choice("a", CHIP_OPTION_LIMIT))).toBe(true);
    expect(usesChips(choice("a", CHIP_OPTION_LIMIT + 1))).toBe(false);
    expect(usesChips(question("t", "TEXT"))).toBe(false);
  });

  it("gives buttons the whole row and lets a drop-down pair up like any short field", () => {
    expect(fullIds([choice("chips", 4)])).toEqual(["chips"]);
    expect(fullIds([choice("a", 8), question("b", "NUMBER")])).toEqual([]);
    expect(fullIds([question("a", "NUMBER"), choice("list", 8), question("c", "NUMBER")])).toEqual([]);
  });

  it("starts a new run after the buttons", () => {
    expect(fullIds([question("a", "TEXT"), choice("chips", 3), question("b", "TEXT")])).toEqual(["a", "b", "chips"]);
  });

  it("has a hint for the drop-down", () => {
    expect(placeholderFor(choice("list", 8), REGISTRATION_TEXT_VI)).toBe(REGISTRATION_TEXT_VI.choosePlaceholder);
  });
});

describe("promptForDisplay", () => {
  it("drops an optional note typed into the question, in either language", () => {
    expect(promptForDisplay("Website (không bắt buộc)")).toBe("Website");
    expect(promptForDisplay("Website (KHÔNG BẮT BUỘC)  ")).toBe("Website");
    expect(promptForDisplay("Website (optional)")).toBe("Website");
  });

  it("leaves a question that only mentions it in the middle", () => {
    expect(promptForDisplay("Số điện thoại (không bắt buộc) của bạn")).toBe("Số điện thoại (không bắt buộc) của bạn");
    expect(promptForDisplay("Vai trò của bạn")).toBe("Vai trò của bạn");
  });
});

describe("placeholderFor", () => {
  it("gives each kind of answer its standard hint", () => {
    const text = REGISTRATION_TEXT_VI;
    expect(placeholderFor(question("a", "TEXT"), text)).toBe("Nhập câu trả lời...");
    expect(placeholderFor(question("a", "LONG_TEXT"), text)).toBe("Nhập mô tả chi tiết...");
    expect(placeholderFor(question("a", "NUMBER"), text)).toBe("Nhập số...");
    expect(placeholderFor(question("a", "YEAR"), text)).toBe("VD: 2015");
    expect(placeholderFor(question("a", "URL"), text)).toBe("https://...");
  });
});

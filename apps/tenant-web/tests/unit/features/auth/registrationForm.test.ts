import { describe, expect, it } from "vitest";
import { ApiError, type PublicApplicationQuestion } from "@pte/api-client";
import {
  INITIAL_REGISTRATION_VALUES,
  hasRegistrationErrors,
  interpretSubmitError,
  reconcileFailure,
  resolveStepAction,
  stepForFailure,
  suggestOrganizationCode,
  toSubmitRequest,
  validateRegistration,
  type RegistrationValues,
} from "@/features/auth/registrationForm";

const QUESTIONS: PublicApplicationQuestion[] = [
  {
    publicId: "year",
    promptVi: "Thành lập năm nào?",
    promptEn: "Founded?",
    questionType: "YEAR",
    minValue: null,
    maxValue: null,
    required: true,
    options: [],
  },
  {
    publicId: "link",
    promptVi: "Website?",
    promptEn: "Website?",
    questionType: "URL",
    minValue: null,
    maxValue: null,
    required: false,
    options: [],
  },
];

const VALID: RegistrationValues = {
  ...INITIAL_REGISTRATION_VALUES,
  orgName: " Bright English Center ",
  orgType: "school",
  requestedCode: "bright-center",
  contactEmail: "admin@bright.vn",
  contactPhone: "  ",
  taxCode: " 0101234567 ",
  provinceCode: "1",
  wardCode: "4",
  address: " 24 Hoàng Hữ Nam ",
  answers: { year: " 2015 " },
};

const apiError = (status: number, code: string | undefined, body: unknown = undefined): ApiError =>
  new ApiError(status === 0 ? "network" : "validation", status, "x", body, { code });

describe("validateRegistration", () => {
  it("accepts a complete application", () => {
    expect(hasRegistrationErrors(validateRegistration(VALID, QUESTIONS, 2026))).toBe(false);
  });

  it("requires the address, province and ward", () => {
    const errors = validateRegistration(
      { ...VALID, provinceCode: "", wardCode: "", address: "   " },
      QUESTIONS,
      2026,
    );
    expect(errors.fields).toMatchObject({
      provinceCode: "provinceRequired",
      wardCode: "wardRequired",
      address: "addressRequired",
    });
  });

  it("checks the answers against the questions", () => {
    const errors = validateRegistration({ ...VALID, answers: { link: "example.com" } }, QUESTIONS, 2026);
    expect(errors.answers).toEqual({ year: "answerRequired", link: "answerInvalidUrl" });
  });

  it("keeps the existing rules for the basic fields", () => {
    const errors = validateRegistration(
      { ...VALID, orgName: "", orgType: "", requestedCode: "A", contactEmail: "nope", taxCode: "" },
      QUESTIONS,
      2026,
    );
    expect(errors.fields).toMatchObject({
      orgName: "organizationNameRequired",
      orgType: "organizationTypeRequired",
      requestedCode: "requestedCodeInvalid",
      contactEmail: "emailInvalid",
      taxCode: "taxCodeRequired",
    });
  });
});

describe("toSubmitRequest", () => {
  it("trims text, drops an empty phone and sends one answer per question shown", () => {
    expect(toSubmitRequest(VALID, QUESTIONS)).toEqual({
      orgName: "Bright English Center",
      orgType: "school",
      requestedCode: "bright-center",
      contactEmail: "admin@bright.vn",
      contactPhone: undefined,
      taxCode: "0101234567",
      provinceCode: "1",
      wardCode: "4",
      address: "24 Hoàng Hữ Nam",
      answers: [
        { questionId: "year", answer: "2015" },
        { questionId: "link", answer: "" },
      ],
    });
  });
});

describe("interpretSubmitError", () => {
  it("puts a duplicate on the field that caused it", () => {
    expect(interpretSubmitError(apiError(409, "TENANT_TAX_CODE_ALREADY_USED"))).toEqual({
      field: { name: "taxCode", message: "duplicateTaxCode" },
    });
    expect(interpretSubmitError(apiError(409, "APPLICATION_EMAIL_ALREADY_PENDING")).field?.name).toBe("contactEmail");
    expect(interpretSubmitError(apiError(400, "LOCATION_SELECTION_INVALID")).field).toEqual({
      name: "wardCode",
      message: "locationInvalid",
    });
  });

  it("puts a refused answer under its question", () => {
    const body = { data: { questionId: "year", reason: "INVALID_YEAR" } };
    expect(interpretSubmitError(apiError(422, "APPLICATION_ANSWER_INVALID", body))).toEqual({
      answer: { questionId: "year", message: "answerInvalidYear" },
    });
  });

  it("falls back to the general message when the answer problem cannot be read", () => {
    expect(interpretSubmitError(apiError(422, "APPLICATION_ANSWER_INVALID", { data: null }))).toEqual({
      banner: "applicationInvalid",
    });
    expect(interpretSubmitError(apiError(422, "APPLICATION_ANSWER_INVALID", { data: { reason: "NEW" } }))).toEqual({
      banner: "applicationInvalid",
    });
  });

  it("explains rate limits, lost connections and other failures", () => {
    expect(interpretSubmitError(apiError(429, undefined))).toEqual({ banner: "rateLimited" });
    expect(interpretSubmitError(apiError(0, undefined))).toEqual({ banner: "networkError" });
    expect(interpretSubmitError(apiError(422, "TENANT_APPLICATION_INVALID"))).toEqual({ banner: "applicationInvalid" });
    expect(interpretSubmitError(apiError(500, undefined))).toEqual({ banner: "submitFailed" });
    expect(interpretSubmitError(new Error("boom"))).toEqual({ banner: "submitFailed" });
  });
});

describe("reconcileFailure", () => {
  it("keeps an answer problem about a question the form shows", () => {
    const failure = { answer: { questionId: "year", message: "answerInvalidYear" as const } };
    expect(reconcileFailure(failure, QUESTIONS)).toEqual({ failure, questionsStale: false });
  });

  it("turns a problem about a question the form never showed into a stale-list message", () => {
    const failure = { answer: { questionId: "unknown", message: "answerRequired" as const } };
    expect(reconcileFailure(failure, QUESTIONS)).toEqual({
      failure: { banner: "questionsStale" },
      questionsStale: true,
    });
    expect(reconcileFailure(failure, [])).toMatchObject({ questionsStale: true });
  });

  it("leaves every other failure alone", () => {
    const failure = { banner: "rateLimited" as const };
    expect(reconcileFailure(failure, QUESTIONS)).toEqual({ failure, questionsStale: false });
  });
});

describe("suggestOrganizationCode", () => {
  it("turns a Vietnamese name into a code made of lowercase letters, digits and hyphens", () => {
    expect(suggestOrganizationCode("Trung tâm Anh ngữ Bright")).toBe("trung-tam-anh-ngu-bright");
    expect(suggestOrganizationCode("Đại học Đà Nẵng")).toBe("dai-hoc-da-nang");
  });

  it("collapses punctuation and trims hyphens at both ends", () => {
    expect(suggestOrganizationCode("  PTE & IELTS -- Center!  ")).toBe("pte-ielts-center");
  });

  it("stops at the 32-character limit without leaving a trailing hyphen", () => {
    const code = suggestOrganizationCode("Trung tâm luyện thi tiếng Anh quốc tế Bright Future");
    expect(code.length).toBeLessThanOrEqual(32);
    expect(code.endsWith("-")).toBe(false);
    expect(/^[a-z0-9-]*$/.test(code)).toBe(true);
  });

  it("gives nothing for a name with no letters or digits", () => {
    expect(suggestOrganizationCode("   ")).toBe("");
    expect(suggestOrganizationCode("!!!")).toBe("");
  });
});

describe("resolveStepAction", () => {
  const complete: RegistrationValues = { ...VALID, answers: { year: "2015" } };

  it("moves on from the first step once its own fields are right, without asking about the questions", () => {
    const firstStepOnly = { ...complete, answers: {} };
    expect(resolveStepAction(1, true, firstStepOnly, QUESTIONS, 2026)).toEqual({ kind: "advance" });
  });

  it("stays on the first step and reports only that step's fields when one is wrong", () => {
    const action = resolveStepAction(1, true, { ...complete, answers: {}, orgName: "", address: "" }, QUESTIONS, 2026);

    expect(action).toMatchObject({ kind: "invalid", step: 1 });
    if (action.kind !== "invalid") throw new Error("expected invalid");
    expect(action.errors.fields).toMatchObject({ orgName: "organizationNameRequired", address: "addressRequired" });
    expect(action.errors.answers).toEqual({});
  });

  it("sends the application from the second step when everything is right", () => {
    expect(resolveStepAction(2, true, complete, QUESTIONS, 2026)).toEqual({ kind: "submit" });
  });

  it("keeps the second step open when only an answer is wrong", () => {
    const action = resolveStepAction(2, true, { ...complete, answers: {} }, QUESTIONS, 2026);

    expect(action).toMatchObject({ kind: "invalid", step: 2 });
    if (action.kind !== "invalid") throw new Error("expected invalid");
    expect(action.errors.answers).toEqual({ year: "answerRequired" });
  });

  it("takes the person back to the first step when a field there turns out to be wrong at submit time", () => {
    const action = resolveStepAction(2, true, { ...complete, taxCode: "" }, QUESTIONS, 2026);

    expect(action).toMatchObject({ kind: "invalid", step: 1 });
  });

  it("is a single step when no question is asked: it checks everything and submits", () => {
    expect(resolveStepAction(1, false, { ...complete, answers: {} }, [], 2026)).toEqual({ kind: "submit" });
    expect(resolveStepAction(1, false, { ...complete, orgName: "" }, [], 2026)).toMatchObject({
      kind: "invalid",
      step: 1,
    });
  });
});

describe("stepForFailure", () => {
  it("returns to the first step for a refused field and stays on the questions otherwise", () => {
    expect(stepForFailure({ field: { name: "taxCode", message: "duplicateTaxCode" } })).toBe(1);
    expect(stepForFailure({ answer: { questionId: "year", message: "answerRequired" } })).toBe(2);
    expect(stepForFailure({ banner: "rateLimited" })).toBe(2);
  });
});

import { ApiError, type PublicApplicationQuestion, type SubmitApplicationRequest } from "@pte/api-client";
import type { RegistrationText } from "./constants";
import { answerErrorKeyForReason, validateAnswers, type AnswerErrorKey } from "./registrationAnswers";

type MessageKey = keyof RegistrationText;

export interface RegistrationValues {
  orgName: string;
  orgType: string;
  requestedCode: string;
  contactEmail: string;
  contactPhone: string;
  taxCode: string;
  provinceCode: string;
  wardCode: string;
  address: string;
  /** Answer text by question id. */
  answers: Record<string, string>;
}

export type RegistrationField = Exclude<keyof RegistrationValues, "answers">;
export type RegistrationFieldErrors = Partial<Record<RegistrationField, MessageKey>>;

export interface RegistrationErrors {
  fields: RegistrationFieldErrors;
  answers: Record<string, AnswerErrorKey>;
}

export const INITIAL_REGISTRATION_VALUES: RegistrationValues = {
  orgName: "",
  orgType: "",
  requestedCode: "",
  contactEmail: "",
  contactPhone: "",
  taxCode: "",
  provinceCode: "",
  wardCode: "",
  address: "",
  answers: {},
};

export const NO_REGISTRATION_ERRORS: RegistrationErrors = { fields: {}, answers: {} };

const REQUESTED_CODE_PATTERN = /^[a-z0-9-]{3,32}$/;
const REQUESTED_CODE_MAX_LENGTH = 32;

/**
 * A starting point for the organization code taken from its name: "Trung tâm Anh ngữ Bright" becomes
 * "trung-tam-anh-ngu-bright". Accents are dropped, anything else becomes a hyphen, and it is cut to the code's
 * 32-character limit. The applicant can change it, and it stops following the name once they do.
 */
export const suggestOrganizationCode = (organizationName: string): string =>
  organizationName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, REQUESTED_CODE_MAX_LENGTH)
    .replace(/-+$/, "");

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export const validateRegistration = (
  values: RegistrationValues,
  questions: readonly PublicApplicationQuestion[],
  currentYear: number,
): RegistrationErrors => {
  const fields: RegistrationFieldErrors = {};
  if (!values.orgName.trim()) fields.orgName = "organizationNameRequired";
  if (!values.orgType) fields.orgType = "organizationTypeRequired";
  if (!REQUESTED_CODE_PATTERN.test(values.requestedCode.trim())) fields.requestedCode = "requestedCodeInvalid";
  if (!values.contactEmail.trim()) fields.contactEmail = "emailRequired";
  else if (!EMAIL_PATTERN.test(values.contactEmail)) fields.contactEmail = "emailInvalid";
  if (!values.taxCode.trim()) fields.taxCode = "taxCodeRequired";
  if (!values.provinceCode) fields.provinceCode = "provinceRequired";
  if (!values.wardCode) fields.wardCode = "wardRequired";
  if (!values.address.trim()) fields.address = "addressRequired";
  return { fields, answers: validateAnswers(questions, values.answers, currentYear) };
};

export const hasRegistrationErrors = (errors: RegistrationErrors): boolean =>
  Object.keys(errors.fields).length > 0 || Object.keys(errors.answers).length > 0;

/** The form is filled in over two steps: the organization and its address, then the screening questions. */
export type RegistrationStep = 1 | 2;

/** What pressing the primary button does at the current step. */
export type StepAction =
  | { kind: "advance" }
  | { kind: "submit" }
  | { kind: "invalid"; errors: RegistrationErrors; step: RegistrationStep };

/**
 * Decides what the primary button does: on the first step of a two-step form it checks only that step's fields and
 * moves on; otherwise it checks everything and sends the application. A problem with a first-step field always
 * takes the person back to the first step, so an error is never left on a page they cannot see.
 */
export const resolveStepAction = (
  step: RegistrationStep,
  hasQuestionStep: boolean,
  values: RegistrationValues,
  questions: readonly PublicApplicationQuestion[],
  currentYear: number,
): StepAction => {
  if (step === 1 && hasQuestionStep) {
    const fields = validateRegistration(values, [], currentYear).fields;
    return Object.keys(fields).length > 0
      ? { kind: "invalid", errors: { fields, answers: {} }, step: 1 }
      : { kind: "advance" };
  }
  const errors = validateRegistration(values, questions, currentYear);
  if (!hasRegistrationErrors(errors)) return { kind: "submit" };
  return { kind: "invalid", errors, step: Object.keys(errors.fields).length > 0 ? 1 : 2 };
};

/** Where the server's refusal belongs: a field of the first step, or else the questions. */
export const stepForFailure = (failure: SubmitFailure): RegistrationStep => (failure.field ? 1 : 2);

/** The request the server expects: trimmed text, and one answer per question shown (blank when skipped). */
export const toSubmitRequest = (
  values: RegistrationValues,
  questions: readonly PublicApplicationQuestion[],
): SubmitApplicationRequest => ({
  orgName: values.orgName.trim(),
  orgType: values.orgType,
  requestedCode: values.requestedCode.trim(),
  contactEmail: values.contactEmail.trim(),
  contactPhone: values.contactPhone.trim() || undefined,
  taxCode: values.taxCode.trim(),
  provinceCode: values.provinceCode,
  wardCode: values.wardCode,
  address: values.address.trim(),
  answers: questions.map((question) => ({
    questionId: question.publicId,
    answer: (values.answers[question.publicId] ?? "").trim(),
  })),
});

/** What to show after the server refused the application. */
export interface SubmitFailure {
  field?: { name: RegistrationField; message: MessageKey };
  answer?: { questionId: string; message: AnswerErrorKey };
  banner?: MessageKey;
}

const FIELD_FOR_CODE: Record<string, { name: RegistrationField; message: MessageKey }> = {
  TENANT_NAME_ALREADY_USED: { name: "orgName", message: "duplicateName" },
  REQUESTED_CODE_ALREADY_USED: { name: "requestedCode", message: "duplicateCode" },
  TENANT_TAX_CODE_ALREADY_USED: { name: "taxCode", message: "duplicateTaxCode" },
  APPLICATION_EMAIL_ALREADY_PENDING: { name: "contactEmail", message: "duplicateEmail" },
  LOCATION_SELECTION_INVALID: { name: "wardCode", message: "locationInvalid" },
};

const ANSWER_INVALID_CODE = "APPLICATION_ANSWER_INVALID";

const readAnswerProblem = (error: ApiError): { questionId: string; reason: string } | null => {
  const body = error.details;
  if (typeof body !== "object" || body === null || !("data" in body)) return null;
  const data = (body as { data: unknown }).data;
  if (typeof data !== "object" || data === null) return null;
  const { questionId, reason } = data as { questionId?: unknown; reason?: unknown };
  return typeof questionId === "string" && typeof reason === "string" ? { questionId, reason } : null;
};

/**
 * An answer problem about a question the form never showed means its list is out of date (it did not load, or an
 * admin changed it): say so, and ask for the list to be fetched again, instead of marking a field that is not there.
 */
export const reconcileFailure = (
  failure: SubmitFailure,
  shownQuestions: readonly PublicApplicationQuestion[],
): { failure: SubmitFailure; questionsStale: boolean } => {
  const refused = failure.answer;
  if (refused && !shownQuestions.some((question) => question.publicId === refused.questionId)) {
    return { failure: { banner: "questionsStale" }, questionsStale: true };
  }
  return { failure, questionsStale: false };
};

export const interpretSubmitError = (error: unknown): SubmitFailure => {
  if (!(error instanceof ApiError)) return { banner: "submitFailed" };
  if (error.code === ANSWER_INVALID_CODE) {
    const problem = readAnswerProblem(error);
    const message = problem ? answerErrorKeyForReason(problem.reason) : null;
    if (problem && message) return { answer: { questionId: problem.questionId, message } };
    return { banner: "applicationInvalid" };
  }
  const field = error.code ? FIELD_FOR_CODE[error.code] : undefined;
  if (field) return { field };
  if (error.status === 429) return { banner: "rateLimited" };
  if (error.kind === "network") return { banner: "networkError" };
  if (error.status === 422 || error.status === 400) return { banner: "applicationInvalid" };
  return { banner: "submitFailed" };
};

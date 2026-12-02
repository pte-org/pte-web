import type { PublicApplicationQuestion } from "@pte/api-client";
import type { RegistrationText } from "./constants";

/** Copy keys of the messages an answer can fail with. */
export type AnswerErrorKey = keyof Pick<
  RegistrationText,
  | "answerRequired"
  | "answerTooLong"
  | "answerNotANumber"
  | "answerOutOfRange"
  | "answerInvalidYear"
  | "answerInvalidUrl"
>;

/** Same limits as the server, which stays the authority; the form only reports problems sooner. */
export const ANSWER_LIMITS = {
  text: 500,
  longText: 2000,
  url: 500,
  minYear: 1900,
} as const;

const WHOLE_NUMBER = /^-?\d{1,12}$/;
const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** The year in Vietnam, which is how the server counts it: just after midnight on 1 January the two can differ from UTC. */
export const currentYearInVietnam = (now: Date = new Date()): number =>
  Number(new Intl.DateTimeFormat("en-US", { timeZone: VIETNAM_TIME_ZONE, year: "numeric" }).format(now));

const WHITESPACE = /\s/;

/** Server reason code (APPLICATION_ANSWER_INVALID) to the message shown under the question. */
const REASON_TO_KEY: Record<string, AnswerErrorKey> = {
  REQUIRED: "answerRequired",
  TOO_LONG: "answerTooLong",
  NOT_A_NUMBER: "answerNotANumber",
  OUT_OF_RANGE: "answerOutOfRange",
  INVALID_YEAR: "answerInvalidYear",
  INVALID_URL: "answerInvalidUrl",
};

export const answerErrorKeyForReason = (reason: string): AnswerErrorKey | null =>
  REASON_TO_KEY[reason] ?? null;

const isWebUrl = (value: string): boolean => {
  if (value.length > ANSWER_LIMITS.url || WHITESPACE.test(value)) return false;
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".");
  } catch {
    return false;
  }
};

/**
 * Checks one answer against its question: null when it is fine (an empty optional answer is fine), else the copy key
 * of the message to show.
 */
export const validateAnswer = (
  question: PublicApplicationQuestion,
  rawValue: string,
  currentYear: number,
): AnswerErrorKey | null => {
  const value = rawValue.trim();
  if (!value) return question.required ? "answerRequired" : null;
  switch (question.questionType) {
    case "TEXT":
      return value.length > ANSWER_LIMITS.text ? "answerTooLong" : null;
    case "LONG_TEXT":
      return value.length > ANSWER_LIMITS.longText ? "answerTooLong" : null;
    case "NUMBER": {
      if (!WHOLE_NUMBER.test(value)) return "answerNotANumber";
      const number = Number(value);
      const belowMin = question.minValue !== null && number < question.minValue;
      const aboveMax = question.maxValue !== null && number > question.maxValue;
      return belowMin || aboveMax ? "answerOutOfRange" : null;
    }
    case "YEAR": {
      if (!WHOLE_NUMBER.test(value)) return "answerInvalidYear";
      const year = Number(value);
      return year < ANSWER_LIMITS.minYear || year > currentYear ? "answerInvalidYear" : null;
    }
    case "URL":
      return isWebUrl(value) ? null : "answerInvalidUrl";
  }
};

/** Errors for every question, keyed by question id; empty when all answers are acceptable. */
export const validateAnswers = (
  questions: readonly PublicApplicationQuestion[],
  answers: Readonly<Record<string, string>>,
  currentYear: number,
): Record<string, AnswerErrorKey> => {
  const errors: Record<string, AnswerErrorKey> = {};
  for (const question of questions) {
    const error = validateAnswer(question, answers[question.publicId] ?? "", currentYear);
    if (error) errors[question.publicId] = error;
  }
  return errors;
};

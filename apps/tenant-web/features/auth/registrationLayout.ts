import type { ApplicationQuestionType, PublicApplicationQuestion } from "@pte/api-client";
import type { RegistrationText } from "./constants";

/** A label longer than this takes the whole row, so two neighbours rarely differ in how many lines their label uses. */
export const LONG_LABEL_LENGTH = 45;

const OPTIONAL_SUFFIX = /\s*\((?:không bắt buộc|optional)\)\s*$/i;

/**
 * The question as an applicant reads it, without a trailing "(không bắt buộc)" or "(optional)" an admin may have typed
 * into the text: the form adds its own quiet note for optional questions, so keeping both would show it twice.
 */
export const promptForDisplay = (prompt: string): string => prompt.replace(OPTIONAL_SUFFIX, "").trim();

/** Up to this many options are shown as buttons to pick from; more than that become a drop-down list. */
export const CHIP_OPTION_LIMIT = 5;

/** A single-choice question shown as a row of buttons rather than a drop-down. */
export const usesChips = (question: PublicApplicationQuestion): boolean =>
  question.questionType === "SINGLE_CHOICE" && question.options.length <= CHIP_OPTION_LIMIT;

/** Kinds that always take a full row: long text, and a link, which is long by nature. */
const FULL_WIDTH_TYPES: readonly ApplicationQuestionType[] = ["LONG_TEXT", "URL"];

/** Kinds whose box is short enough that it should not be stretched across the row when it ends up alone. */
const KEEPS_HALF_WIDTH: readonly ApplicationQuestionType[] = ["NUMBER", "YEAR"];

/**
 * Which questions take the whole row, by id. Short questions sit two to a row; a run of them is cut wherever a
 * full-width question (long text, a link, or a long label) comes. If a run has an odd number of questions, its last
 * one is stretched so no row ends half empty, unless it is a number or a year, whose short box should stay short.
 */
export const fullWidthQuestionIds = (
  questions: readonly PublicApplicationQuestion[],
  labelOf: (question: PublicApplicationQuestion) => string,
): Set<string> => {
  const full = new Set<string>();
  let run: PublicApplicationQuestion[] = [];
  const closeRun = (): void => {
    const last = run[run.length - 1];
    if (run.length % 2 === 1 && last && !KEEPS_HALF_WIDTH.includes(last.questionType)) full.add(last.publicId);
    run = [];
  };
  for (const question of questions) {
    const alwaysFull =
      FULL_WIDTH_TYPES.includes(question.questionType) ||
      usesChips(question) ||
      labelOf(question).length > LONG_LABEL_LENGTH;
    if (alwaysFull) {
      full.add(question.publicId);
      closeRun();
    } else {
      run.push(question);
    }
  }
  closeRun();
  return full;
};

/** A standard hint for the kind of answer, shown inside an empty box. */
export const placeholderFor = (question: PublicApplicationQuestion, text: RegistrationText): string => {
  switch (question.questionType) {
    case "YEAR":
      return text.yearPlaceholder;
    case "NUMBER":
      return text.numberPlaceholder;
    case "URL":
      return text.urlPlaceholder;
    case "LONG_TEXT":
      return text.longTextPlaceholder;
    case "SINGLE_CHOICE":
      return text.choosePlaceholder;
    default:
      return text.textPlaceholder;
  }
};

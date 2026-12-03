import type {
  ApplicationQuestion,
  ApplicationQuestionOptionInput,
  ApplicationQuestionRequest,
  ApplicationQuestionType,
} from "@pte/api-client";
import type { ApplicationQuestionsText } from "./applicationQuestionsCopy";

export const QUESTION_PROMPT_MAX = 500;

export const QUESTION_TYPES: readonly ApplicationQuestionType[] = [
  "TEXT",
  "LONG_TEXT",
  "NUMBER",
  "YEAR",
  "URL",
  "SINGLE_CHOICE",
];

export const OPTIONS_MIN = 2;
export const OPTIONS_MAX = 10;
export const OPTION_LABEL_MAX = 80;

/** One option while it is being edited; an option that already exists keeps its value so past answers stay valid. */
export interface OptionDraft {
  value: string | null;
  labelVi: string;
  labelEn: string;
}

export const emptyOptionDraft = (): OptionDraft => ({ value: null, labelVi: "", labelEn: "" });

/** What the drawer edits. Bounds stay text so an empty box means "no limit". */
export interface QuestionDraft {
  promptVi: string;
  promptEn: string;
  questionType: ApplicationQuestionType;
  minValue: string;
  maxValue: string;
  required: boolean;
  active: boolean;
  options: OptionDraft[];
}

export const EMPTY_QUESTION_DRAFT: QuestionDraft = {
  promptVi: "",
  promptEn: "",
  questionType: "TEXT",
  minValue: "",
  maxValue: "",
  required: true,
  active: true,
  options: [],
};

export const draftFromQuestion = (question: ApplicationQuestion): QuestionDraft => ({
  promptVi: question.promptVi,
  promptEn: question.promptEn,
  questionType: question.questionType,
  minValue: question.minValue === null ? "" : String(question.minValue),
  maxValue: question.maxValue === null ? "" : String(question.maxValue),
  required: question.required,
  active: question.active,
  options: question.options.map((option) => ({ ...option })),
});

/** Copy keys of the messages a draft can fail with (all plain strings in the copy). */
export type QuestionErrorKey = Extract<
  keyof ApplicationQuestionsText,
  | "PROMPT_VI_REQUIRED"
  | "PROMPT_EN_REQUIRED"
  | "PROMPT_TOO_LONG"
  | "RANGE_INVALID"
  | "RANGE_NOT_WHOLE"
  | "OPTIONS_COUNT"
  | "OPTION_LABEL_REQUIRED"
  | "OPTION_LABEL_TOO_LONG"
  | "OPTIONS_NOT_UNIQUE"
>;

export type QuestionDraftErrors = Partial<Record<"promptVi" | "promptEn" | "minValue" | "maxValue" | "options", QuestionErrorKey>>;

const WHOLE_NUMBER = /^-?\d{1,9}$/;

const parseBound = (value: string): number | null | "invalid" => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return WHOLE_NUMBER.test(trimmed) ? Number(trimmed) : "invalid";
};

/** Only a number question has bounds; they are ignored (and not sent) for any other type. */
const boundsApply = (draft: QuestionDraft): boolean => draft.questionType === "NUMBER";

/** A single-choice question needs 2 to 10 options, each labelled in both languages and told apart by its label. */
const validateOptions = (options: readonly OptionDraft[]): QuestionErrorKey | null => {
  if (options.length < OPTIONS_MIN || options.length > OPTIONS_MAX) return "OPTIONS_COUNT";
  if (options.some((option) => !option.labelVi.trim() || !option.labelEn.trim())) return "OPTION_LABEL_REQUIRED";
  if (options.some((option) => option.labelVi.trim().length > OPTION_LABEL_MAX || option.labelEn.trim().length > OPTION_LABEL_MAX)) {
    return "OPTION_LABEL_TOO_LONG";
  }
  const labels = options.map((option) => option.labelVi.trim().toLowerCase());
  return new Set(labels).size === labels.length ? null : "OPTIONS_NOT_UNIQUE";
};

export const validateQuestionDraft = (draft: QuestionDraft): QuestionDraftErrors => {
  const errors: QuestionDraftErrors = {};
  for (const [field, requiredKey] of [
    ["promptVi", "PROMPT_VI_REQUIRED"],
    ["promptEn", "PROMPT_EN_REQUIRED"],
  ] as const) {
    const value = draft[field].trim();
    if (!value) errors[field] = requiredKey;
    else if (value.length > QUESTION_PROMPT_MAX) errors[field] = "PROMPT_TOO_LONG";
  }
  if (draft.questionType === "SINGLE_CHOICE") {
    const optionsError = validateOptions(draft.options);
    if (optionsError) errors.options = optionsError;
  }
  if (boundsApply(draft)) {
    const min = parseBound(draft.minValue);
    const max = parseBound(draft.maxValue);
    if (min === "invalid") errors.minValue = "RANGE_NOT_WHOLE";
    if (max === "invalid") errors.maxValue = "RANGE_NOT_WHOLE";
    if (typeof min === "number" && typeof max === "number" && min > max) errors.minValue = "RANGE_INVALID";
  }
  return errors;
};

const toOptionInput = (option: OptionDraft): ApplicationQuestionOptionInput => ({
  value: option.value,
  labelVi: option.labelVi.trim(),
  labelEn: option.labelEn.trim(),
});

/** The request for a valid draft. */
export const toQuestionRequest = (draft: QuestionDraft): ApplicationQuestionRequest => {
  const bounds = boundsApply(draft);
  const min = bounds ? parseBound(draft.minValue) : null;
  const max = bounds ? parseBound(draft.maxValue) : null;
  return {
    promptVi: draft.promptVi.trim(),
    promptEn: draft.promptEn.trim(),
    questionType: draft.questionType,
    minValue: typeof min === "number" ? min : null,
    maxValue: typeof max === "number" ? max : null,
    required: draft.required,
    active: draft.active,
    options: draft.questionType === "SINGLE_CHOICE" ? draft.options.map(toOptionInput) : [],
  };
};

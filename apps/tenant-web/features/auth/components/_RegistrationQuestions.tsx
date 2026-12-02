"use client";

import type { ReactElement } from "react";
import { Alert, Button, Input, Textarea, useLocale } from "@pte/ui";
import type { PublicApplicationQuestion } from "@pte/api-client";
import type { RegistrationText } from "../constants";
import type { AnswerErrorKey } from "../registrationAnswers";

interface RegistrationQuestionsProps {
  text: RegistrationText;
  questions: readonly PublicApplicationQuestion[];
  answers: Readonly<Record<string, string>>;
  errors: Readonly<Record<string, AnswerErrorKey>>;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onChange: (questionId: string, value: string) => void;
  onBlur: (question: PublicApplicationQuestion) => void;
}

const placeholderFor = (question: PublicApplicationQuestion, text: RegistrationText): string => {
  switch (question.questionType) {
    case "YEAR":
      return text.yearPlaceholder;
    case "NUMBER":
      return text.numberPlaceholder;
    case "URL":
      return text.urlPlaceholder;
    default:
      return text.answerPlaceholder;
  }
};

/** The screening questions an admin configured, one input per question in the kind that fits its answer. */
export const RegistrationQuestions = ({
  text,
  questions,
  answers,
  errors,
  isLoading,
  isError,
  onRetry,
  onChange,
  onBlur,
}: RegistrationQuestionsProps): ReactElement | null => {
  const { locale } = useLocale();

  if (isError) {
    return (
      <Alert tone="error">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{text.questionsLoadFailed}</span>
          <Button type="button" size="sm" variant="secondary" onClick={onRetry}>
            {text.retry}
          </Button>
        </div>
      </Alert>
    );
  }
  if (isLoading) return <p className="text-sm text-slate-500">{text.questionsLoading}</p>;
  if (questions.length === 0) return null;

  return (
    <div className="space-y-5">
      {questions.map((question) => {
        const prompt = locale === "vi" ? question.promptVi : question.promptEn;
        const label = question.required ? prompt : `${prompt} ${text.optionalSuffix}`;
        const error = errors[question.publicId];
        const common = {
          id: `question-${question.publicId}`,
          label,
          placeholder: placeholderFor(question, text),
          value: answers[question.publicId] ?? "",
          error: error ? text[error] : undefined,
          required: question.required,
          onChange: (value: string) => onChange(question.publicId, value),
          onBlur: () => onBlur(question),
        };
        if (question.questionType === "LONG_TEXT") {
          return (
            <Textarea
              key={question.publicId}
              id={common.id}
              label={common.label}
              placeholder={common.placeholder}
              value={common.value}
              error={common.error}
              required={common.required}
              maxLength={2000}
              onChange={(event) => common.onChange(event.target.value)}
              onBlur={common.onBlur}
            />
          );
        }
        const numeric = question.questionType === "NUMBER" || question.questionType === "YEAR";
        return (
          <Input
            key={question.publicId}
            id={common.id}
            label={common.label}
            placeholder={common.placeholder}
            value={common.value}
            error={common.error}
            required={common.required}
            inputMode={numeric ? "numeric" : question.questionType === "URL" ? "url" : undefined}
            autoComplete={question.questionType === "URL" ? "url" : "off"}
            maxLength={500}
            onChange={(event) => common.onChange(event.target.value)}
            onBlur={common.onBlur}
          />
        );
      })}
    </div>
  );
};

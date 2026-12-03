"use client";

import type { ReactElement } from "react";
import { Alert, Button, Input, Textarea, useLocale } from "@pte/ui";
import type { PublicApplicationQuestion } from "@pte/api-client";
import type { RegistrationText } from "../constants";
import { filterAnswerInput, type AnswerErrorKey } from "../registrationAnswers";
import { fullWidthQuestionIds, placeholderFor, promptForDisplay } from "../registrationLayout";
import { RegistrationChoice } from "./_RegistrationChoice";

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

const MAX_TEXT_LENGTH = 500;
const MAX_LONG_TEXT_LENGTH = 2000;
const YEAR_LENGTH = 4;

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
  const labelOf = (question: PublicApplicationQuestion): string =>
    promptForDisplay(locale === "vi" ? question.promptVi : question.promptEn);
  const fullWidth = fullWidthQuestionIds(questions, labelOf);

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
    // Short answers sit two to a row (see fullWidthQuestionIds); items-start keeps a neighbour from being pulled
    // down when one box shows an error.
    <div className="grid items-start gap-5 sm:grid-cols-2">
      {questions.map((question) => {
        const error = errors[question.publicId];
        const common = {
          id: `question-${question.publicId}`,
          label: labelOf(question),
          labelHint: question.required ? undefined : text.optionalSuffix,
          plainLabel: true,
          placeholder: placeholderFor(question, text),
          value: answers[question.publicId] ?? "",
          error: error ? text[error] : undefined,
          required: question.required,
          onBlur: () => onBlur(question),
        };
        const change = (value: string): void => onChange(question.publicId, filterAnswerInput(question.questionType, value));
        const span = fullWidth.has(question.publicId) ? "sm:col-span-2" : undefined;
        if (question.questionType === "SINGLE_CHOICE") {
          return (
            <div key={question.publicId} className={span}>
              <RegistrationChoice
                id={common.id}
                text={text}
                question={question}
                label={common.label}
                optionalHint={common.labelHint}
                value={common.value}
                error={common.error}
                onChange={change}
              />
            </div>
          );
        }
        if (question.questionType === "LONG_TEXT") {
          return (
            <div key={question.publicId} className={span}>
              <Textarea {...common} rows={4} maxLength={MAX_LONG_TEXT_LENGTH} onChange={(event) => change(event.target.value)} />
            </div>
          );
        }
        const numeric = question.questionType === "NUMBER" || question.questionType === "YEAR";
        const isUrl = question.questionType === "URL";
        return (
          <div key={question.publicId} className={span}>
            <Input
              {...common}
              type={isUrl ? "url" : "text"}
              inputMode={numeric ? "numeric" : isUrl ? "url" : undefined}
              autoComplete={isUrl ? "url" : "off"}
              maxLength={question.questionType === "YEAR" ? YEAR_LENGTH : MAX_TEXT_LENGTH}
              onChange={(event) => change(event.target.value)}
            />
          </div>
        );
      })}
    </div>
  );
};

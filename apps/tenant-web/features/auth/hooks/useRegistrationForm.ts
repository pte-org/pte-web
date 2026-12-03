"use client";

import { useState, type FormEvent } from "react";
import type { PublicApplicationQuestion } from "@pte/api-client";
import { useSubmitApplication } from "@/features/commercialization/api";
import type { RegistrationText } from "../constants";
import { currentYearInVietnam, validateAnswer } from "../registrationAnswers";
import {
  INITIAL_REGISTRATION_VALUES,
  NO_REGISTRATION_ERRORS,
  interpretSubmitError,
  reconcileFailure,
  resolveStepAction,
  stepForFailure,
  suggestOrganizationCode,
  toSubmitRequest,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationStep,
  type RegistrationValues,
} from "../registrationForm";

type MessageKey = keyof RegistrationText;

export interface RegistrationForm {
  values: RegistrationValues;
  errors: RegistrationErrors;
  banner: MessageKey | "";
  submitted: boolean;
  isSubmitting: boolean;
  step: RegistrationStep;
  /** True when pressing the primary button sends the application (always, for a form without questions). */
  isLastStep: boolean;
  goBack: () => void;
  updateField: <K extends RegistrationField>(field: K, value: RegistrationValues[K]) => void;
  updateAnswer: (questionId: string, value: string) => void;
  /** Reports a problem with one answer as soon as the person leaves its input. */
  checkAnswer: (question: PublicApplicationQuestion) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

/** State, validation and submission of the public organization application. */
export const useRegistrationForm = (
  questions: readonly PublicApplicationQuestion[],
  /** Called when the server refuses a question the form did not show, so the list can be fetched again. */
  onQuestionsStale: () => void,
  /** False when no question is asked, so the whole form is one step. */
  hasQuestionStep: boolean,
): RegistrationForm => {
  const [values, setValues] = useState<RegistrationValues>(INITIAL_REGISTRATION_VALUES);
  const [errors, setErrors] = useState<RegistrationErrors>(NO_REGISTRATION_ERRORS);
  const [banner, setBanner] = useState<MessageKey | "">("");
  // Until the applicant types their own code, it follows the organization name.
  const [codeTyped, setCodeTyped] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [requestedStep, setRequestedStep] = useState<RegistrationStep>(1);
  const submit = useSubmitApplication();
  // Questions that go away while the second step is open leave nothing to show there, so fall back to one step.
  const step: RegistrationStep = hasQuestionStep ? requestedStep : 1;

  const updateField: RegistrationForm["updateField"] = (field, value) => {
    if (field === "requestedCode") setCodeTyped(value !== "");
    const suggestsCode = field === "orgName" && !codeTyped;
    setValues((current) => ({
      ...current,
      [field]: value,
      // A ward belongs to one province, so changing the province empties the ward.
      ...(field === "provinceCode" ? { wardCode: "" } : {}),
      ...(suggestsCode ? { requestedCode: suggestOrganizationCode(String(value)) } : {}),
    }));
    setErrors((current) => ({
      ...current,
      fields: {
        ...current.fields,
        [field]: undefined,
        ...(field === "provinceCode" ? { wardCode: undefined } : {}),
        ...(suggestsCode ? { requestedCode: undefined } : {}),
      },
    }));
  };

  const updateAnswer = (questionId: string, value: string): void => {
    setValues((current) => ({ ...current, answers: { ...current.answers, [questionId]: value } }));
    setErrors((current) => ({
      ...current,
      answers: Object.fromEntries(Object.entries(current.answers).filter(([id]) => id !== questionId)),
    }));
  };

  const checkAnswer = (question: PublicApplicationQuestion): void => {
    const message = validateAnswer(question, values.answers[question.publicId] ?? "", currentYearInVietnam());
    if (!message) return;
    setErrors((current) => ({ ...current, answers: { ...current.answers, [question.publicId]: message } }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const action = resolveStepAction(step, hasQuestionStep, values, questions, currentYearInVietnam());
    if (action.kind === "invalid") {
      setErrors(action.errors);
      setRequestedStep(action.step);
      return;
    }
    setErrors(NO_REGISTRATION_ERRORS);
    setBanner("");
    if (action.kind === "advance") {
      setRequestedStep(2);
      return;
    }
    try {
      await submit.mutateAsync(toSubmitRequest(values, questions));
      setSubmitted(true);
    } catch (error) {
      const { failure, questionsStale } = reconcileFailure(interpretSubmitError(error), questions);
      if (questionsStale) onQuestionsStale();
      setRequestedStep(stepForFailure(failure));
      if (failure.field) {
        const { name, message } = failure.field;
        setErrors((current) => ({ ...current, fields: { ...current.fields, [name]: message } }));
      }
      if (failure.answer) {
        const { questionId, message } = failure.answer;
        setErrors((current) => ({ ...current, answers: { ...current.answers, [questionId]: message } }));
      }
      setBanner(failure.banner ?? "");
    }
  };

  return {
    values,
    errors,
    banner,
    submitted,
    isSubmitting: submit.isPending,
    step,
    isLastStep: !hasQuestionStep || step === 2,
    goBack: () => setRequestedStep(1),
    updateField,
    updateAnswer,
    checkAnswer,
    handleSubmit,
  };
};

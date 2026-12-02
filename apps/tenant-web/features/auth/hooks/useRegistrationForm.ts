"use client";

import { useState, type FormEvent } from "react";
import type { PublicApplicationQuestion } from "@pte/api-client";
import { useSubmitApplication } from "@/features/commercialization/api";
import type { RegistrationText } from "../constants";
import { validateAnswer } from "../registrationAnswers";
import {
  INITIAL_REGISTRATION_VALUES,
  NO_REGISTRATION_ERRORS,
  hasRegistrationErrors,
  interpretSubmitError,
  toSubmitRequest,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationValues,
} from "../registrationForm";

type MessageKey = keyof RegistrationText;

export interface RegistrationForm {
  values: RegistrationValues;
  errors: RegistrationErrors;
  banner: MessageKey | "";
  submitted: boolean;
  isSubmitting: boolean;
  updateField: <K extends RegistrationField>(field: K, value: RegistrationValues[K]) => void;
  updateAnswer: (questionId: string, value: string) => void;
  /** Reports a problem with one answer as soon as the person leaves its input. */
  checkAnswer: (question: PublicApplicationQuestion) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

/** State, validation and submission of the public organization application. */
export const useRegistrationForm = (questions: readonly PublicApplicationQuestion[]): RegistrationForm => {
  const [values, setValues] = useState<RegistrationValues>(INITIAL_REGISTRATION_VALUES);
  const [errors, setErrors] = useState<RegistrationErrors>(NO_REGISTRATION_ERRORS);
  const [banner, setBanner] = useState<MessageKey | "">("");
  const [submitted, setSubmitted] = useState(false);
  const submit = useSubmitApplication();

  const updateField: RegistrationForm["updateField"] = (field, value) => {
    setValues((current) => ({
      ...current,
      [field]: value,
      // A ward belongs to one province, so changing the province empties the ward.
      ...(field === "provinceCode" ? { wardCode: "" } : {}),
    }));
    setErrors((current) => ({
      ...current,
      fields: { ...current.fields, [field]: undefined, ...(field === "provinceCode" ? { wardCode: undefined } : {}) },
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
    const message = validateAnswer(question, values.answers[question.publicId] ?? "", new Date().getFullYear());
    if (!message) return;
    setErrors((current) => ({ ...current, answers: { ...current.answers, [question.publicId]: message } }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const nextErrors = validateRegistration(values, questions, new Date().getFullYear());
    setErrors(nextErrors);
    if (hasRegistrationErrors(nextErrors)) return;
    setBanner("");
    try {
      await submit.mutateAsync(toSubmitRequest(values, questions));
      setSubmitted(true);
    } catch (error) {
      const failure = interpretSubmitError(error);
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
    updateField,
    updateAnswer,
    checkAnswer,
    handleSubmit,
  };
};

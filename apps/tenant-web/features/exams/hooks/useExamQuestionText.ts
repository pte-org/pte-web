"use client";

import { useCallback } from "react";
import { useLocale } from "@pte/ui";
import {
  EXAM_QUESTIONS_EN,
  EXAM_QUESTIONS_VI,
  type ExamQuestionMessageKey,
} from "../messages/examQuestions";

export type ExamQuestionText = (
  key: ExamQuestionMessageKey,
  values?: Record<string, string | number>,
) => string;

/** The Questions tab's text in the language the user picked. */
export const useExamQuestionText = (): ExamQuestionText => {
  const { locale, t } = useLocale();
  return useCallback(
    (key, values) => {
      const catalog = locale === "vi" ? EXAM_QUESTIONS_VI : EXAM_QUESTIONS_EN;
      return t(`tenant.examQuestionReview.${key}`, catalog[key], values);
    },
    [locale, t],
  );
};

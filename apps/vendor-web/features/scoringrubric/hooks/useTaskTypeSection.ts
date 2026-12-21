"use client";

import { useCallback } from "react";
import { useQuestionTypes } from "@/features/questiontemplate/api";

/**
 * The exam part a task type belongs to (SPEAKING, WRITING, READING, LISTENING), from the question-type catalogue;
 * undefined when the catalogue does not have it. A task type can count towards several skills, but it sits in one part.
 */
export function useTaskTypeSection(): (code: string) => string | undefined {
  const { data: types = [] } = useQuestionTypes(false);
  return useCallback(
    (code) => types.find((type) => type.code?.toUpperCase() === code.toUpperCase())?.section,
    [types],
  );
}

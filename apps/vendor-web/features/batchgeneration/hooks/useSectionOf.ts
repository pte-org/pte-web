"use client";

import { useMemo } from "react";
import { useQuestionTypes } from "@/features/questiontemplate/api";

/** The exam section of a task type (by its code or task type key), from the question types; null when unknown. */
export function useSectionOf(): (taskType: string) => string | null {
  const { data: questionTypes = [] } = useQuestionTypes(false);
  return useMemo(() => {
    const sections = new Map<string, string>();
    for (const type of questionTypes) {
      if (type.section) {
        sections.set(type.code, type.section);
        if (type.taskTypeKey) sections.set(type.taskTypeKey, type.section);
      }
    }
    return (taskType: string): string | null => sections.get(taskType) ?? null;
  }, [questionTypes]);
}

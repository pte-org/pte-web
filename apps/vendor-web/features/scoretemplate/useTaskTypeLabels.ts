"use client";

import { useMemo } from "react";
import { taskTypeLabel } from "../questiongeneration/utils/taskTypeLabel";
import { useQuestionTypes } from "../questiontemplate/api";

/** READ_ALOUD to "Read Aloud": the catalogue's display name when it has one, else the code in Title Case. */
export const useTaskTypeLabels = (): ((code: string) => string) => {
  const { data: questionTypes = [] } = useQuestionTypes(false);
  const names = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of questionTypes) {
      if (item.code && item.displayName) map.set(item.code.toUpperCase(), item.displayName);
    }
    return map;
  }, [questionTypes]);
  return (code) => names.get(code.toUpperCase()) ?? taskTypeLabel(code);
};

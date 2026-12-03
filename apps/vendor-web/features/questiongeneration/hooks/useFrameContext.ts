"use client";

import { useMemo } from "react";
import { useQuestionTypes } from "@/features/questiontemplate/api";
import type { QuestionTypeResponse } from "@pte/api-client";
import type { FrameContext } from "../replay";

export interface TaskFrameContext {
  context: FrameContext;
  /** The question type of the task, once loaded (its name and section are shown with the replay). */
  questionType: QuestionTypeResponse | undefined;
}

/**
 * What the replay of a question needs to know about its task type: which pieces its form has and whether it makes
 * media. The open question and the lanes replayed in the background read it the same way.
 */
export function useFrameContext(
  taskType: string | undefined,
  needsAudio: boolean,
  needsImage: boolean,
): TaskFrameContext {
  const { data: questionTypes = [] } = useQuestionTypes(false);
  const questionType = questionTypes.find((type) => type.code === taskType || type.taskTypeKey === taskType);
  const context = useMemo<FrameContext>(
    () => ({
      needs: {
        prompt: questionType?.requiresPromptText ?? true,
        options: questionType?.requiresOptions ?? false,
        audio: needsAudio,
        image: needsImage,
        reference: (questionType?.requiresReferenceAnswer ?? false) || (questionType?.requiresCorrectAnswer ?? false),
      },
      needsMedia: needsAudio || needsImage,
    }),
    [questionType, needsAudio, needsImage],
  );
  return { context, questionType };
}

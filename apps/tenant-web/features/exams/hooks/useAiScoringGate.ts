"use client";

import { ApiError } from "@pte/api-client";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { useSession } from "../api";
import { useScoringActionText } from "./useScoringActionText";

const SESSION_NOT_CLOSED_CODE = "AI_SCORING_SESSION_NOT_CLOSED";

interface AiScoringGate {
  /** The server only scores a closed exam; false while the exam is still loading or nothing is left to score. */
  canScore: boolean;
  /** Why scoring is unavailable: the exam is not closed, or every submission is already AI-scored. */
  blockedHint: string | undefined;
  /** A scoring failure in the language the user picked. */
  scoringErrorMessage: (error: unknown) => string | undefined;
}

export const useAiScoringGate = (sessionPublicId: string, aiScoringDone = false): AiScoringGate => {
  const text = useScoringActionText();
  const { data: session } = useSession(sessionPublicId);
  const closed = session?.status === "CLOSED";

  return {
    canScore: closed && !aiScoringDone,
    blockedHint: !session ? undefined : !closed ? text.requiresClosedExam : aiScoringDone ? text.allScored : undefined,
    scoringErrorMessage: (error) =>
      error instanceof ApiError && error.code === SESSION_NOT_CLOSED_CODE
        ? text.requiresClosedExam
        : errorMessage(error),
  };
};

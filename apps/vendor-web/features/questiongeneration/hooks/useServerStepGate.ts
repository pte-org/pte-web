"use client";

import { useEffect } from "react";
import type { QuestionGenerationHoldStage } from "@pte/api-client";
import { useQuestionGenerationJob } from "../api";
import { useContinueJob, useSetJobStepByStep } from "../stepApi";
import { useReplayActions } from "./useReplayActions";
import { useReplayPace } from "./useReplayStore";

/**
 * The steps where the server itself waits, by the rank of the pause bar's step: after the checks, the review and the
 * media. After writing the screen waits alone; the server goes on to the checks.
 */
const SERVER_STAGE_OF_GATE: Readonly<Record<number, QuestionGenerationHoldStage>> = {
  2: "WRITTEN",
  3: "REVIEWED",
  4: "MEDIA",
};

/** The server step a Continue at the bar's step `heldRank` releases; null when only the screen waits there. */
export const serverStageOfGate = (heldRank: number | null): QuestionGenerationHoldStage | null =>
  heldRank === null ? null : (SERVER_STAGE_OF_GATE[heldRank] ?? null);

export interface ServerStepGate {
  enabled: boolean;
  toggle: (on: boolean) => void;
  /** Continue for the question held at the bar's step `heldRank`. */
  release: (index: number, heldRank: number | null) => void;
}

/**
 * "Stop after each step" kept on the server: the job really waits after a step until Continue, so it never runs ahead
 * of the screen. The screen's own hold follows the server's setting, which is read when the job loads.
 */
export function useServerStepGate(jobId: string): ServerStepGate {
  const { pauseEachStep } = useReplayPace();
  const actions = useReplayActions();
  const serverOn = useQuestionGenerationJob(jobId).data?.stepByStep;
  const setOnServer = useSetJobStepByStep(jobId);
  const continueOnServer = useContinueJob(jobId);
  useEffect(() => {
    if (serverOn !== undefined) actions.setPauseEachStep(serverOn);
  }, [serverOn, actions]);
  return {
    enabled: pauseEachStep,
    toggle: (on) => {
      actions.setPauseEachStep(on);
      setOnServer.mutate(on);
    },
    release: (index, heldRank) => {
      actions.release(jobId, index);
      const stage = serverStageOfGate(heldRank);
      if (stage) continueOnServer.mutate({ index, stage });
    },
  };
}

"use client";

import { useEffect } from "react";
import { useQuestionGenerationJob } from "../api";
import { useContinueJob, useSetJobStepByStep } from "../stepApi";
import { heldStageOf, isAtServerHold, serverStageOfGate } from "../replay/serverStage";
import { useReplayActions } from "./useReplayActions";
import { useReplayPace, useReplayStoreInstance } from "./useReplayStore";
import { jobOf } from "../replay/store";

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
  const store = useReplayStoreInstance();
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
      const state = store.getState();
      // Read from the store, the same record that made the screen stop here.
      const serverHeld = isAtServerHold(state, jobId, index) ? heldStageOf(jobOf(state, jobId).record?.heldStage) : null;
      actions.release(jobId, index);
      // At the end of what the screen has, the server waits too: Continue releases the step it waits at.
      const stage = serverHeld ?? serverStageOfGate(heldRank);
      if (stage) continueOnServer.mutate({ index, stage });
    },
  };
}

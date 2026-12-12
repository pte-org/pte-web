"use client";

import { useMemo } from "react";
import type { QuestionGenerationJobResponse } from "@pte/api-client";
import type { FrameContext } from "../replay";
import {
  applyRecord,
  cancelOnScreen,
  follow,
  release,
  restoreMarks,
  setCapacity,
  setContext,
  setFocus,
  setPace,
  type FocusedQuestion,
  type ReplayMark,
} from "../replay/store";
import { storePauseEachStep } from "./usePauseEachStep";
import { useReplayStoreInstance } from "./useReplayStore";

export interface ReplayActions {
  /** Continue: the question may leave the step it waits at. */
  release: (jobId: string, index: number) => void;
  /** Pause after each step, for every question of the page; remembered in this browser. */
  setPauseEachStep: (on: boolean) => void;
  setCharsPerSecond: (charsPerSecond: number) => void;
  /** Stop every replay where it is (a paused batch), or let it play again. */
  setFrozen: (frozen: boolean) => void;
  /** The job was cancelled from the page: its questions stop on screen where they stand. */
  cancelOnScreen: (jobId: string) => void;
  /** Where questions stood before a reload; each goes back there once its script is read again. */
  restoreMarks: (marks: Readonly<Record<string, ReplayMark>>) => void;
  focus: (question: FocusedQuestion | null) => void;
  /** The jobs the page replays, in run order. */
  follow: (jobIds: readonly string[]) => void;
  setCapacity: (capacity: number) => void;
  applyRecord: (jobId: string, record: QuestionGenerationJobResponse) => void;
  setContext: (jobId: string, context: FrameContext) => void;
}

/** Everything the screen may change in the replay; each one is a pure update of the store. */
export function useReplayActions(): ReplayActions {
  const store = useReplayStoreInstance();
  return useMemo<ReplayActions>(() => ({
    release: (jobId, index) => store.dispatch((state) => release(state, jobId, index)),
    setPauseEachStep: (on) => {
      storePauseEachStep(on);
      store.dispatch((state) => setPace(state, { pauseEachStep: on }));
    },
    setCharsPerSecond: (charsPerSecond) => store.dispatch((state) => setPace(state, { charsPerSecond })),
    setFrozen: (frozen) => store.dispatch((state) => setPace(state, { frozen })),
    cancelOnScreen: (jobId) => store.dispatch((state) => cancelOnScreen(state, jobId)),
    restoreMarks: (marks) => store.dispatch((state) => restoreMarks(state, marks)),
    focus: (question) => store.dispatch((state) => setFocus(state, question)),
    follow: (jobIds) => store.dispatch((state) => follow(state, jobIds)),
    setCapacity: (capacity) => store.dispatch((state) => setCapacity(state, capacity)),
    applyRecord: (jobId, record) => store.dispatch((state) => applyRecord(state, jobId, record)),
    setContext: (jobId, context) => store.dispatch((state) => setContext(state, jobId, context)),
  }), [store]);
}

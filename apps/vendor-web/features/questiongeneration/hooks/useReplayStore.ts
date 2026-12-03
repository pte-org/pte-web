"use client";

import { createContext, useContext, useMemo, useRef, useSyncExternalStore } from "react";
import type { QuestionGenerationJobResponse } from "@pte/api-client";
import { frameOf, type Frame, type FrameContext, type ItemScript, type Playhead } from "../replay";
import type { ReplayStore } from "../replay/runtime";
import {
  jobOf,
  lanesOf,
  playheadOf,
  type JobReplay,
  type LaneView,
  type ReplayPace,
  type ReplayState,
} from "../replay/store";

export const ReplayStoreContext = createContext<ReplayStore | null>(null);

/** The page's replay store; a replay component outside a `ReplayStoreProvider` is a programming error. */
export function useReplayStoreInstance(): ReplayStore {
  const store = useContext(ReplayStoreContext);
  if (store === null) throw new Error("A replay component is rendered outside ReplayStoreProvider.");
  return store;
}

/**
 * Reads part of the replay state. The component renders again only when what it reads changes (`isEqual`), not on
 * every frame of the clock. `key` names what is read (for instance the job), so a new key reads afresh.
 */
export function useReplaySelector<T>(key: string, select: (state: ReplayState) => T, isEqual: (left: T, right: T) => boolean = Object.is): T {
  const store = useReplayStoreInstance();
  const cache = useRef<{ state: ReplayState; key: string; value: T } | null>(null);
  const read = (): T => {
    const state = store.getState();
    const cached = cache.current;
    if (cached && cached.state === state && cached.key === key) return cached.value;
    const value = select(state);
    const kept = cached && cached.key === key && isEqual(cached.value, value) ? cached.value : value;
    cache.current = { state, key, value: kept };
    return kept;
  };
  return useSyncExternalStore(store.subscribe, read, read);
}

interface FrameInputs {
  item: ItemScript | undefined;
  playhead: Playhead;
  pace: ReplayPace;
  context: FrameContext | null;
}

const sameInputs = (left: FrameInputs, right: FrameInputs): boolean =>
  left.item === right.item && left.playhead === right.playhead && left.pace === right.pace && left.context === right.context;

/** What the screen shows of one question now; null until its task type is known. */
export function useReplayFrame(jobId: string, index: number): Frame | null {
  const inputs = useReplaySelector(`${jobId}:${index}`, (state): FrameInputs => {
    const job = jobOf(state, jobId);
    return { item: job.script.items[index], playhead: playheadOf(state, jobId, index), pace: state.pace, context: job.context };
  }, sameInputs);
  return useMemo(() => {
    const { item, playhead, pace, context } = inputs;
    return context === null ? null : frameOf(item, playhead, { ...pace, revealAll: false }, context);
  }, [inputs]);
}

const sameLanes = (left: LaneView[], right: LaneView[]): boolean =>
  left.length === right.length &&
  left.every((lane, at) => {
    const other = right[at];
    return other !== undefined && lane.jobId === other.jobId && lane.stage === other.stage && lane.held === other.held && lane.done === other.done;
  });

/** The lanes replayed now, in run order. */
export const useReplayLanes = (): LaneView[] => useReplaySelector("lanes", lanesOf, sameLanes);

/** What the page has received of one job: its stream, its record and its connection. */
export const useJobReplay = (jobId: string): JobReplay => useReplaySelector(jobId, (state) => jobOf(state, jobId));

/** The job record last loaded, or null. */
export const useJobRecord = (jobId: string): QuestionGenerationJobResponse | null =>
  useReplaySelector(`record:${jobId}`, (state) => jobOf(state, jobId).record);

export const useReplayPace = (): ReplayPace => useReplaySelector("pace", (state) => state.pace);

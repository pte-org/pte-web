"use client";

import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { followQuestionGenerationJob } from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { LIVE_RECONNECT_DELAY_MS } from "../liveConstants";
import { createReplayStore, startReplayClock, startStreamManager, type FollowJob } from "../replay/runtime";
import { initialReplayState, setCapacity } from "../replay/store";
import { TYPING_SPEEDS } from "../typingConstants";
import { readPauseEachStep } from "../hooks/usePauseEachStep";
import { ReplayStoreContext } from "../hooks/useReplayStore";
import { readTypingSpeed } from "../hooks/useTypingSpeed";

interface ReplayStoreProviderProps {
  /** Lanes: the jobs one batch runs at once (1 for a page showing one job). */
  capacity: number;
  children: ReactNode;
}

const followJob: FollowJob = (jobId, onEvent, signal) => followQuestionGenerationJob(apiClient, jobId, onEvent, signal);

/**
 * One replay store for the page, with its one clock and its streams. Everything replayed inside reads it; leaving the
 * page stops the clock and closes every stream.
 */
export const ReplayStoreProvider = ({ capacity, children }: ReplayStoreProviderProps): ReactElement => {
  const [store] = useState(() => createReplayStore(initialReplayState(
    { charsPerSecond: TYPING_SPEEDS[readTypingSpeed()], pauseEachStep: readPauseEachStep() },
    capacity,
  )));
  useEffect(() => {
    const stopClock = startReplayClock(store);
    const stopStreams = startStreamManager(store, followJob, LIVE_RECONNECT_DELAY_MS);
    return () => {
      stopClock();
      stopStreams();
    };
  }, [store]);
  useEffect(() => store.dispatch((state) => setCapacity(state, capacity)), [store, capacity]);
  return <ReplayStoreContext.Provider value={store}>{children}</ReplayStoreContext.Provider>;
};

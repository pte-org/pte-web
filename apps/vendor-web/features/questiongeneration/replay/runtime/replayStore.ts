import type { ReplayState } from "../store";

export type ReplayUpdate = (state: ReplayState) => ReplayState;

/** The replay state of one page and who listens to it; changed only through the pure functions of `store/`. */
export interface ReplayStore {
  getState: () => ReplayState;
  /** Applies an update; listeners hear of it only when the state changed. */
  dispatch: (update: ReplayUpdate) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createReplayStore(initial: ReplayState): ReplayStore {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    dispatch: (update) => {
      const next = update(state);
      if (next === state) return;
      state = next;
      for (const listener of [...listeners]) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

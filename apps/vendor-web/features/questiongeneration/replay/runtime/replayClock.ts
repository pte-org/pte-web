import { tick } from "../store";
import type { ReplayStore } from "./replayStore";

/** Time that passes in one frame is capped, so a tab that was hidden does not make the replay jump when it returns. */
export const FRAME_CAP_MS = 250;

export interface FrameScheduler {
  request: (callback: () => void) => number;
  cancel: (handle: number) => void;
  now: () => number;
}

export const ANIMATION_FRAMES: FrameScheduler = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
  now: () => performance.now(),
};

/**
 * The one clock of the page: every frame plays the time that passed for every playing question. It stops when a frame
 * moves nothing (every question waits for the stream, for Continue, or is over) and starts again on the next change
 * of the store, so an idle page does no work. Returns the function that stops it for good.
 */
export function startReplayClock(store: ReplayStore, frames: FrameScheduler = ANIMATION_FRAMES): () => void {
  let handle: number | null = null;
  let last = 0;
  let ticking = false;

  const frame = (): void => {
    const now = frames.now();
    const elapsed = Math.min(Math.max(0, now - last), FRAME_CAP_MS);
    last = now;
    const before = store.getState();
    ticking = true;
    store.dispatch((state) => tick(state, elapsed));
    ticking = false;
    handle = store.getState() === before && elapsed > 0 ? null : frames.request(frame);
  };
  const wake = (): void => {
    if (handle !== null || ticking) return;
    last = frames.now();
    handle = frames.request(frame);
  };

  const unsubscribe = store.subscribe(wake);
  wake();
  return () => {
    unsubscribe();
    if (handle !== null) frames.cancel(handle);
    handle = null;
  };
}

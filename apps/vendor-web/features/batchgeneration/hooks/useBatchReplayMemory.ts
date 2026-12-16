"use client";

import { useCallback, useEffect, useRef } from "react";
import { useReplayStoreInstance } from "../../questiongeneration/hooks/useReplayStore";
import { marksOf } from "../../questiongeneration/replay/store";
import { writeBatchReplay } from "../utils/replayMemory";

const SAVE_EVERY_MS = 1000;

interface BatchReplayMemory {
  batchId: string;
  /** The jobs still being replayed. */
  replaying: readonly string[];
  focusedId: string | null;
  paused: boolean;
  /** The replay is over: nothing is kept. */
  done: boolean;
}

/**
 * Keeps where the batch page's replay stands in this browser, so a reload plays on from there instead of jumping to the
 * results. Saved every second and when the page is left; forgotten once the replay is over. Returns `forget`.
 */
export function useBatchReplayMemory({ batchId, replaying, focusedId, paused, done }: BatchReplayMemory): () => void {
  const store = useReplayStoreInstance();
  const latest = useRef({ replaying, focusedId, paused, done });
  // After each render, not during it: refs must not be written while rendering. Once done, it stays done.
  useEffect(() => {
    if (!latest.current.done) latest.current = { replaying, focusedId, paused, done };
  });
  useEffect(() => {
    const save = (): void => {
      const now = latest.current;
      if (now.done || now.replaying.length === 0) {
        writeBatchReplay(batchId, null);
        return;
      }
      writeBatchReplay(batchId, {
        watched: [...now.replaying],
        focusedId: now.focusedId,
        paused: now.paused,
        marks: marksOf(store.getState(), now.replaying),
        savedAt: Date.now(),
      });
    };
    const timer = window.setInterval(save, SAVE_EVERY_MS);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [batchId, store]);
  // Forget it for good (the batch was cancelled): the page is about to be left and must not save it again.
  return useCallback(() => {
    latest.current = { ...latest.current, done: true };
    writeBatchReplay(batchId, null);
  }, [batchId]);
}

"use client";

import { useMemo } from "react";
import { endPlayhead, frameOf, START_PLAYHEAD, type Frame, type FrameContext, type ItemScript, type ReplaySettings } from "../replay";

/** Everything the stream has sent is shown at once: no typing pace and no pause between steps. */
const LIVE_SETTINGS: ReplaySettings = { charsPerSecond: 1, pauseEachStep: false, revealAll: true };

/**
 * The frame of a question at the newest point its stream has reached. Each new event moves the screen straight to it,
 * so a question that ended (or is half written) is shown as the server has it, never replayed.
 */
export function useLiveFrame(item: ItemScript | undefined, context: FrameContext): Frame {
  return useMemo(() => {
    const playhead = item && item.steps.length > 0 ? endPlayhead(item, context) : START_PLAYHEAD;
    return frameOf(item, playhead, LIVE_SETTINGS, context);
  }, [item, context]);
}

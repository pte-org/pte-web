import { advance } from "../advance";
import type { Playhead, ReplaySettings } from "../frameTypes";
import { playheadKey, samePlayhead } from "../playhead";
import { nextReleased } from "../releaseGate";
import { jobOf } from "./jobAccess";
import { placeMarks } from "./marks";
import { itemsOf, playheadOf } from "./progress";
import { refreshSlots } from "./slots";
import type { FocusedQuestion, ReplayPace, ReplayState } from "./storeTypes";

export const settingsOf = (state: ReplayState): ReplaySettings => ({ ...state.pace, revealAll: false });

/** The jobs whose questions move: the ones holding a lane, and the one on screen. */
export function playingJobs(state: ReplayState): string[] {
  const focused = state.focus?.jobId;
  return focused && !state.slots.active.includes(focused) ? [...state.slots.active, focused] : [...state.slots.active];
}

/**
 * Plays `elapsedMs` of every question of every playing job, on screen or not, with the same pace and the same stops:
 * the one clock of the page. Returns the same state when nothing moved.
 */
export function tick(given: ReplayState, elapsedMs: number): ReplayState {
  // A question read again after a reload goes back where it stood first, even while nothing plays.
  const state = placeMarks(given);
  if (elapsedMs <= 0 || state.pace.frozen) return state;
  const settings = settingsOf(state);
  let playheads: Record<string, Playhead> | null = null;
  for (const jobId of playingJobs(state)) {
    const { context } = jobOf(state, jobId);
    if (context === null) continue;
    for (const item of itemsOf(state, jobId)) {
      const before = playheadOf(state, jobId, item.index);
      const after = advance(before, item, elapsedMs, settings, context);
      if (samePlayhead(before, after)) continue;
      playheads ??= { ...state.playheads };
      playheads[playheadKey(jobId, item.index)] = after;
    }
  }
  return refreshSlots(playheads === null ? state : { ...state, playheads });
}

/** Continue: the question may leave the step it waits at. */
export function release(state: ReplayState, jobId: string, index: number): ReplayState {
  const item = jobOf(state, jobId).script.items[index];
  if (!item) return state;
  const before = playheadOf(state, jobId, index);
  const released = nextReleased(before, item);
  if (released === before.released) return state;
  return { ...state, playheads: { ...state.playheads, [playheadKey(jobId, index)]: { ...before, released } } };
}

export function setPace(state: ReplayState, pace: Partial<ReplayPace>): ReplayState {
  const next = { ...state.pace, ...pace };
  return next.charsPerSecond === state.pace.charsPerSecond && next.pauseEachStep === state.pace.pauseEachStep
    && Boolean(next.frozen) === Boolean(state.pace.frozen)
    ? state
    : { ...state, pace: next };
}

export function setFocus(state: ReplayState, focus: FocusedQuestion | null): ReplayState {
  const same = focus?.jobId === state.focus?.jobId && focus?.index === state.focus?.index;
  return same ? state : { ...state, focus };
}

import { isWaiting } from "../../liveConstants";
import { jobOf } from "./jobAccess";
import { isJobPlayed } from "./progress";
import type { ReplayState } from "./storeTypes";

const sameList = (left: readonly string[], right: readonly string[]): boolean =>
  left.length === right.length && left.every((value, index) => value === right[index]);

/** The job has run (or is running): it has a record past waiting, or its stream has sent something. */
function hasRun(state: ReplayState, jobId: string): boolean {
  const job = jobOf(state, jobId);
  // A job held at a step (step by step) waits as PENDING on the server, but it has run.
  return job.record !== null
    && (!isWaiting(job.record) || Boolean(job.record.heldStage) || Object.keys(job.script.items).length > 0);
}

/**
 * Hands the lanes out again: a job whose replay is over leaves its lane for good, and free lanes go to the next jobs
 * in run order that have run and are not played yet. A job keeps its lane while it waits again (its batch paused).
 */
export function refreshSlots(state: ReplayState): ReplayState {
  const { slots, followed } = state;
  const newlyPlayed = slots.active.filter((jobId) => isJobPlayed(state, jobId));
  const played = newlyPlayed.length > 0 ? [...slots.played, ...newlyPlayed] : slots.played;
  const active = slots.active.filter((jobId) => followed.includes(jobId) && !played.includes(jobId));
  for (const jobId of followed) {
    if (active.length >= slots.capacity) break;
    if (!active.includes(jobId) && !played.includes(jobId) && hasRun(state, jobId)) active.push(jobId);
  }
  if (sameList(active, slots.active) && played === slots.played) return state;
  return { ...state, slots: { ...slots, active, played } };
}

/** The jobs the page replays, in run order. */
export function follow(state: ReplayState, jobIds: readonly string[]): ReplayState {
  return refreshSlots(sameList(jobIds, state.followed) ? state : { ...state, followed: [...jobIds] });
}

/** As many lanes as one batch runs at once (at least one). Lanes already taken are kept. */
export function setCapacity(state: ReplayState, capacity: number): ReplayState {
  const next = Math.max(1, capacity);
  return next === state.slots.capacity ? state : refreshSlots({ ...state, slots: { ...state.slots, capacity: next } });
}

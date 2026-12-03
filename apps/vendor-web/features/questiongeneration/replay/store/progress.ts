import { START_PLAYHEAD } from "../advance";
import type { Playhead } from "../frameTypes";
import { playheadKey } from "../playhead";
import type { ItemScript } from "../scriptTypes";
import { isRunning, jobOf } from "./jobAccess";
import type { ReplayState } from "./storeTypes";

export const playheadOf = (state: ReplayState, jobId: string, index: number): Playhead =>
  state.playheads[playheadKey(jobId, index)] ?? START_PLAYHEAD;

/** The question's script, in index order. */
export function itemsOf(state: ReplayState, jobId: string): ItemScript[] {
  return Object.values(jobOf(state, jobId).script.items).sort((left, right) => left.index - right.index);
}

/** The replay of the question has reached its outcome. */
export function isQuestionPlayed(state: ReplayState, jobId: string, index: number): boolean {
  const item = jobOf(state, jobId).script.items[index];
  return item?.steps[playheadOf(state, jobId, index).step]?.kind === "outcome";
}

/** The job is over and every one of its questions has played to its outcome. */
export function isJobPlayed(state: ReplayState, jobId: string): boolean {
  const { record } = jobOf(state, jobId);
  if (record === null || isRunning(record)) return false;
  const indexes = new Set([...record.items.map((item) => item.index), ...itemsOf(state, jobId).map((item) => item.index)]);
  return [...indexes].every((index) => isQuestionPlayed(state, jobId, index));
}

import { START_PLAYHEAD } from "../advance";
import type { Playhead } from "../frameTypes";
import { playheadKey } from "../playhead";
import type { ItemScript } from "../scriptTypes";
import { rankOf } from "../steps";
import { jobOf } from "./jobAccess";
import { isQuestionPlayed, itemsOf, playheadOf } from "./progress";
import type { ReplayMark, ReplayState } from "./storeTypes";

/** Where every question of `jobIds` stands now, to be kept across a reload. */
export function marksOf(state: ReplayState, jobIds: readonly string[]): Record<string, ReplayMark> {
  const marks: Record<string, ReplayMark> = {};
  for (const jobId of jobIds) {
    for (const item of itemsOf(state, jobId)) {
      const playhead = playheadOf(state, jobId, item.index);
      const step = item.steps[playhead.step];
      if (step) marks[playheadKey(jobId, item.index)] = { key: step.key, rank: rankOf(step), charMilli: playhead.charMilli };
    }
  }
  // A question not reached yet keeps the mark it was given, so a second reload before its script is read loses nothing.
  return { ...state.marks, ...marks };
}

export function restoreMarks(state: ReplayState, marks: Readonly<Record<string, ReplayMark>>): ReplayState {
  return Object.keys(marks).length === 0 ? state : { ...state, marks: { ...state.marks, ...marks } };
}

/** The step a mark stands for: the same step, else the last one before it; the text typed only counts on the same. */
function placed(item: ItemScript, mark: ReplayMark): Playhead {
  const same = item.steps.findIndex((step) => step.key === mark.key);
  if (same >= 0) return { ...START_PLAYHEAD, step: same, charMilli: mark.charMilli, released: same };
  let step = 0;
  item.steps.forEach((candidate, at) => {
    if (rankOf(candidate) <= mark.rank) step = at;
  });
  return { ...START_PLAYHEAD, step, released: step };
}

/** Puts each marked question back where it stood, as soon as its script is read again; the mark is then used up. */
export function placeMarks(state: ReplayState): ReplayState {
  const marks = state.marks;
  if (!marks || Object.keys(marks).length === 0) return state;
  let playheads: Record<string, Playhead> | null = null;
  const left: Record<string, ReplayMark> = { ...marks };
  for (const jobId of state.followed) {
    if (jobOf(state, jobId).context === null) continue;
    for (const item of itemsOf(state, jobId)) {
      const key = playheadKey(jobId, item.index);
      const mark = left[key];
      if (!mark || item.steps.length === 0) continue;
      playheads ??= { ...state.playheads };
      playheads[key] = placed(item, mark);
      delete left[key];
    }
  }
  return playheads === null ? state : { ...state, playheads, marks: left };
}

/** The saved questions of `jobIds` the screen has not shown saved yet: what a cancel discards. */
export function unshownQuestionIds(state: ReplayState, jobIds: readonly string[]): string[] {
  return jobIds.flatMap((jobId) =>
    (jobOf(state, jobId).record?.items ?? [])
      .filter((item) => !isQuestionPlayed(state, jobId, item.index))
      .flatMap((item) => (typeof item.questionPublicId === "string" ? [item.questionPublicId] : [])),
  );
}

import { chipOfStep } from "../chip";
import { frameOf } from "../frameOf";
import type { Frame } from "../frameTypes";
import { jobOf } from "./jobAccess";
import { playingJobs, settingsOf } from "./playback";
import { isQuestionPlayed, itemsOf, playheadOf } from "./progress";
import type { ReplayState } from "./storeTypes";

/** Where a lane's replay stands, for the lane list. */
export interface LaneView {
  jobId: string;
  /** The stage of the first question still playing (of the last one once all are played); QUEUED while halted. */
  stage: string;
  held: boolean;
  done: boolean;
}

/** What the screen shows of one question now; null until its task type is known. */
export function frameOfQuestion(state: ReplayState, jobId: string, index: number): Frame | null {
  const job = jobOf(state, jobId);
  if (job.context === null) return null;
  return frameOf(job.script.items[index], playheadOf(state, jobId, index), settingsOf(state), job.context);
}

/**
 * The stage a question's replay is at, for its row in a list: cheap enough to read for every row on every frame.
 * QUEUED while its run is stopped and the replay has caught up; null while nothing of it has arrived.
 */
export function stageOfQuestion(state: ReplayState, jobId: string, index: number): string | null {
  const item = jobOf(state, jobId).script.items[index];
  if (!item) return null;
  const { step } = playheadOf(state, jobId, index);
  const halted = item.halted === true && !item.ended && step + 1 >= item.steps.length;
  return halted ? "QUEUED" : chipOfStep(item.steps[step] ?? null).stage;
}

/** Where the job's replay stands; null while nothing of it has arrived or its task type is not known. */
export function laneOf(state: ReplayState, jobId: string): LaneView | null {
  let lane: LaneView | null = null;
  for (const item of itemsOf(state, jobId)) {
    const frame = frameOfQuestion(state, jobId, item.index);
    if (frame === null) return null;
    lane = { jobId, stage: frame.halted ? "QUEUED" : frame.chip.stage, held: frame.held, done: frame.done };
    if (!frame.done) return lane;
  }
  return lane;
}

/** The lanes replayed now, in run order: never more than the page has lanes. */
export function lanesOf(state: ReplayState): LaneView[] {
  return state.slots.active.map((jobId) => laneOf(state, jobId) ?? { jobId, stage: "QUEUED", held: false, done: false });
}

/** The job is replayed now or will be (it is followed and its replay is not over). */
export const isReplaying = (state: ReplayState, jobId: string): boolean =>
  state.followed.includes(jobId) && !state.slots.played.includes(jobId);

/** The job's questions move now (it holds a lane, or it is on screen). */
export const isPlaying = (state: ReplayState, jobId: string): boolean => playingJobs(state).includes(jobId);

/** The question a job opens on: the first one still playing, else the last; null while it has none. */
export function openIndexOf(state: ReplayState, jobId: string): number | null {
  const items = itemsOf(state, jobId);
  const playing = items.find((item) => !isQuestionPlayed(state, jobId, item.index));
  return (playing ?? items.at(-1))?.index ?? null;
}

export { isJobPlayed, isQuestionPlayed } from "./progress";

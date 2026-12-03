import type { Frame, Playhead } from "../../../../../../features/questiongeneration/replay";
import { endsStage } from "../../../../../../features/questiongeneration/replay/releaseGate";
import {
  frameOfQuestion,
  isJobPlayed,
  jobOf,
  playheadOf,
  type ReplayState,
} from "../../../../../../features/questiongeneration/replay/store";
import { frameViolations } from "../invariants";

/** What one question looked like on the tick before, to compare the next tick with. */
export interface QuestionMemory {
  playhead: Playhead;
  frame: Frame;
  steps: number;
}

export type Memory = Map<string, QuestionMemory>;

const doneBoxes = (frame: Frame): number => frame.steps.filter((step) => step.status === "done").length;

/** The questions of every job the page has received anything of, with their frame now. */
export function questionsOf(state: ReplayState): { jobId: string; index: number; frame: Frame }[] {
  const all: { jobId: string; index: number; frame: Frame }[] = [];
  for (const jobId of Object.keys(state.jobs)) {
    for (const item of Object.values(jobOf(state, jobId).script.items)) {
      const frame = frameOfQuestion(state, jobId, item.index);
      if (frame) all.push({ jobId, index: item.index, frame });
    }
  }
  return all;
}

/** B1 to B5 and B7 for one question, against the tick before (and I1 to I5, I7 of the one-question harness). */
function questionViolations(state: ReplayState, jobId: string, index: number, frame: Frame, before: QuestionMemory | undefined): string[] {
  const item = jobOf(state, jobId).script.items[index];
  const playhead = playheadOf(state, jobId, index);
  const problems = frameViolations({ frame, item, previousStep: before?.frame.stepIndex ?? null });
  if (frame.held) {
    // B3: a question only waits for Continue at the end of a stage.
    if (!item || !endsStage(item, frame.stepIndex)) problems.push(`B3 held at step ${frame.stepIndex}, not the end of a stage`);
    // B2 and B4: nothing reads as at work while it waits.
    if (frame.steps.some((step) => step.status === "active")) problems.push("B2 a step bar box runs while held");
    if (frame.typing || frame.flying !== null) problems.push("B4 typing or a piece flying while held");
  }
  if (!before) return problems;
  // B1: the playhead never goes back.
  const back = playhead.step < before.playhead.step ||
    (playhead.step === before.playhead.step && playhead.charMilli < before.playhead.charMilli);
  if (back) problems.push(`B1 playhead went back from step ${before.playhead.step} to ${playhead.step}`);
  // B2: the step bar does not lose a done box, unless a new writing round starts or the run was stopped.
  const newRound = (frame.step?.round ?? 0) > (before.frame.step?.round ?? 0);
  if (doneBoxes(frame) < doneBoxes(before.frame) && !newRound && !frame.halted) {
    problems.push(`B2 the step bar went from ${doneBoxes(before.frame)} to ${doneBoxes(frame)} done boxes`);
  }
  // B5: a question played to its end stays there.
  if (before.frame.done && !frame.done) problems.push("B5 a played question plays again");
  // B7: what arrived never goes away.
  if ((item?.steps.length ?? 0) < before.steps) problems.push(`B7 the script lost steps (${before.steps} → ${item?.steps.length ?? 0})`);
  return problems;
}

/** Every batch invariant on one tick; updates `memory` to this tick. */
export function tickViolations(state: ReplayState, previous: ReplayState | null, memory: Memory): string[] {
  const problems: string[] = [];
  // B6: never more lanes than the batch runs at once, and a job leaves its lane only once its replay is over.
  if (state.slots.active.length > state.slots.capacity) {
    problems.push(`B6 ${state.slots.active.length} lanes for ${state.slots.capacity}`);
  }
  for (const jobId of previous?.slots.active ?? []) {
    if (!state.slots.active.includes(jobId) && !isJobPlayed(state, jobId)) problems.push(`B6 ${jobId} left its lane early`);
  }
  // B7: a job's questions never go away.
  for (const [jobId, job] of Object.entries(previous?.jobs ?? {})) {
    const now = Object.keys(jobOf(state, jobId).script.items).length;
    if (now < Object.keys(job.script.items).length) problems.push(`B7 ${jobId} lost questions`);
  }
  for (const { jobId, index, frame } of questionsOf(state)) {
    const key = `${jobId}:${index}`;
    problems.push(...questionViolations(state, jobId, index, frame, memory.get(key)).map((problem) => `${key} ${problem}`));
    const steps = jobOf(state, jobId).script.items[index]?.steps.length ?? 0;
    memory.set(key, { playhead: playheadOf(state, jobId, index), frame, steps });
  }
  return problems;
}

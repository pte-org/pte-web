import { START_PLAYHEAD } from "../advance";
import type { Playhead } from "../frameTypes";
import { playheadKey } from "../playhead";
import { stepKey } from "../steps";
import type { ItemScript, ScriptStep } from "../scriptTypes";
import { jobOf } from "./jobAccess";
import { isQuestionPlayed, itemsOf, playheadOf } from "./progress";
import { refreshSlots } from "./slots";
import type { ReplayState } from "./storeTypes";

/** The question ends where the screen stands: what it had not shown yet is dropped, and it reads as cancelled. */
function cutHere(item: ItemScript, at: number): ItemScript {
  const steps: ScriptStep[] = [
    ...item.steps.slice(0, at + 1),
    { key: stepKey("outcome", 0), kind: "outcome", round: 0, outcome: "CANCELLED" },
  ];
  return { ...item, steps, ended: true, pendingOutcome: null };
}

/**
 * A question cancelled from the page stops on screen at once, whatever the server had done meanwhile: each question
 * of the job not played to its end is cut where it stands and goes to its cancelled outcome. Its lane is freed.
 */
export function cancelOnScreen(state: ReplayState, jobId: string): ReplayState {
  const job = jobOf(state, jobId);
  let items = job.script.items;
  const playheads: Record<string, Playhead> = { ...state.playheads };
  for (const item of itemsOf(state, jobId)) {
    if (isQuestionPlayed(state, jobId, item.index) || item.steps.length === 0) continue;
    const at = Math.min(playheadOf(state, jobId, item.index).step, item.steps.length - 1);
    items = { ...items, [item.index]: cutHere(item, at) };
    playheads[playheadKey(jobId, item.index)] = { ...START_PLAYHEAD, step: at + 1, released: at + 2 };
  }
  if (items === job.script.items) return state;
  return refreshSlots({
    ...state,
    jobs: { ...state.jobs, [jobId]: { ...job, script: { ...job.script, items } } },
    playheads,
  });
}

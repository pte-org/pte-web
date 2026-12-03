import { stageOfStep } from "./chip";
import type { Playhead } from "./frameTypes";
import type { ItemScript } from "./scriptTypes";

/**
 * Whether the step at `index` is the last of its stage, where "pause after each step" stops. A stage is what the pause
 * bar names (Writing, Checks, Review, Media); its small steps (each check of the Checks) play on without a stop, so
 * the bar never says a stage is done while the stage is still running. At the live edge nothing is known yet: false.
 */
export function endsStage(item: ItemScript, index: number): boolean {
  const next = item.steps[index + 1];
  return next !== undefined && stageOfStep(next) !== stageOfStep(item.steps[index] ?? null);
}

/**
 * What `released` becomes when the person presses Continue: the playhead may leave the step it is on. At the last step
 * the script has so far there is nothing to leave to, so nothing is released in advance for steps not yet written.
 */
export function nextReleased(playhead: Playhead, item: ItemScript): number {
  const hasNext = playhead.step + 1 < item.steps.length;
  return hasNext ? Math.max(playhead.released, playhead.step + 1) : playhead.released;
}

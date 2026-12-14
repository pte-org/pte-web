import type { PastReview, Playhead } from "./frameTypes";
import type { ItemScript } from "./scriptTypes";

/**
 * The review that sent the draft back, while the round written after it has not reached its own review yet: the
 * person can still read why the question is being written again. Null once the current round has a review of its own.
 */
export function pastReviewOf(item: ItemScript, playhead: Playhead): PastReview | null {
  const current = item.steps[Math.min(playhead.step, item.steps.length - 1)];
  if (!current) return null;
  const round = current.kind === "assemble" || current.kind === "outcome" ? item.round : current.round;
  for (let at = Math.min(playhead.step, item.steps.length - 1); at >= 0; at -= 1) {
    const step = item.steps[at];
    if (step?.kind !== "review" || step.superseded || !step.verdict) continue;
    if (step.round >= round) return null;
    return { round: step.round, text: step.text, checks: Object.values(step.checks) };
  }
  return null;
}

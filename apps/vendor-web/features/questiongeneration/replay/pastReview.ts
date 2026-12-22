import type { PastReview, Playhead } from "./frameTypes";
import type { ItemScript, ReviewStep } from "./scriptTypes";
import { typedChars } from "./viewOf";

/**
 * A review that ran to its end. An earlier round only moves on once its review is over, and a review cut off by a
 * stop is superseded, so the text alone tells it: a snapshot keeps one verdict, and a picture's verdict replaces the
 * content one, so a finished review of an earlier round can come without its own.
 */
const finished = (step: ReviewStep): boolean => !step.superseded && (step.verdict !== null || step.text !== "");

/**
 * The review that sent the draft back, kept until the round written after it has finished its own review: the person
 * can still read why the question is being written again while the new review is written. Null once the new review
 * is done, and in the first round.
 */
export function pastReviewOf(item: ItemScript, playhead: Playhead): PastReview | null {
  const last = Math.min(playhead.step, item.steps.length - 1);
  const current = item.steps[last];
  if (!current) return null;
  const round = current.kind === "assemble" || current.kind === "outcome" ? item.round : current.round;
  for (let at = last; at >= 0; at -= 1) {
    const step = item.steps[at];
    if (step?.kind !== "review" || !finished(step)) continue;
    if (step.round >= round) {
      // The review of this round replaces the earlier one once the replay has shown it to its end: passed, or
      // standing on it with its verdict in and every character typed.
      if (at < playhead.step || (step.verdict !== null && typedChars(playhead) >= step.text.length)) return null;
      continue;
    }
    return { round: step.round, text: step.text, checks: Object.values(step.checks) };
  }
  return null;
}

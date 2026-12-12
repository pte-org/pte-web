import type { QuestionGenerationHoldStage } from "@pte/api-client";
import { jobOf, playheadOf, type ReplayState } from "./store";

/**
 * The steps where the server itself waits, by the rank of the pause bar's step: after the checks, the review and the
 * media. After writing the screen waits alone; the server goes on to the checks.
 */
const SERVER_STAGE_OF_GATE: Readonly<Record<number, QuestionGenerationHoldStage>> = {
  2: "WRITTEN",
  3: "REVIEWED",
  4: "MEDIA",
};

/** The stage of "index:STAGE". */
export const heldStageOf = (heldStage: string | null | undefined): QuestionGenerationHoldStage | null =>
  // The server only holds at these stages.
  (heldStage?.split(":")[1] as QuestionGenerationHoldStage | undefined) ?? null;

/** The question stands at the last step the screen has while the server waits for its Continue. */
export function isAtServerHold(state: ReplayState, jobId: string, index: number): boolean {
  const item = jobOf(state, jobId).script.items[index];
  return Boolean(item?.heldOnServer) && item !== undefined && playheadOf(state, jobId, index).step >= item.steps.length - 1;
}

/** The server step a Continue at the bar's step `heldRank` releases; null when only the screen waits there. */
export const serverStageOfGate = (heldRank: number | null): QuestionGenerationHoldStage | null =>
  heldRank === null ? null : (SERVER_STAGE_OF_GATE[heldRank] ?? null);

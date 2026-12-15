import type { QuestionGenerationBatchQuestion } from "@pte/api-client";

/**
 * The result cards as the person sees the batch. The server is often done with a question long before the screen has
 * replayed it, so a question of a job still replayed reads as being made, at the stage its lane shows (waiting when it
 * has no lane yet), with nothing of what was written: the grid never tells more than the replay has shown.
 */
export function slotsAsWatched(
  slots: readonly QuestionGenerationBatchQuestion[],
  replaying: ReadonlySet<string>,
  laneStages: Readonly<Record<string, string>>,
): readonly QuestionGenerationBatchQuestion[] {
  if (!slots.some((slot) => replaying.has(slot.jobPublicId))) return slots;
  return slots.map((slot) =>
    replaying.has(slot.jobPublicId)
      ? {
          ...slot,
          stage: laneStages[slot.jobPublicId] ?? "QUEUED",
          failureCode: null,
          questionPublicId: null,
          topic: null,
          promptExcerpt: null,
          options: [],
          correctOptionIndex: null,
          audioRef: null,
          imageRef: null,
          audioSeconds: null,
          voice: null,
          chartType: null,
          words: null,
          reviewPassed: null,
          reviewTotal: null,
        }
      : slot,
  );
}

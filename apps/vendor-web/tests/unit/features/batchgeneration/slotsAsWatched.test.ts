import { describe, expect, it } from "vitest";
import type { QuestionGenerationBatchQuestion } from "@pte/api-client";
import { slotsAsWatched } from "../../../../features/batchgeneration/utils/slotsAsWatched";
import { slotState } from "../../../../features/batchgeneration/utils/batchResults";

const saved = (jobPublicId: string): QuestionGenerationBatchQuestion =>
  // Only the job, the stage and what a card previews matter here.
  ({ jobPublicId, stage: "SAVED", questionPublicId: `q-${jobPublicId}`, promptExcerpt: "text", options: [] }) as unknown as QuestionGenerationBatchQuestion;

describe("slotsAsWatched", () => {
  it("shows a question the screen still replays as being made, with nothing of what was written", () => {
    const [shown] = slotsAsWatched([saved("a")], new Set(["a"]), { a: "REVIEWING" });
    expect(shown && slotState(shown)).toBe("running");
    expect(shown?.questionPublicId).toBeNull();
    expect(shown?.promptExcerpt).toBeNull();
  });

  it("shows a replayed question without a lane as waiting, and the others as the server has them", () => {
    const shown = slotsAsWatched([saved("a"), saved("b")], new Set(["a"]), {});
    expect(shown.map((slot) => slotState(slot))).toEqual(["waiting", "saved"]);
  });

  it("returns the same cards when nothing is replayed", () => {
    const slots = [saved("a")];
    expect(slotsAsWatched(slots, new Set(), {})).toBe(slots);
  });
});

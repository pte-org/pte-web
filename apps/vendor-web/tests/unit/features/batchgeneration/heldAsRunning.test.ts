import { describe, expect, it } from "vitest";
import type { QuestionGenerationBatchResponse } from "@pte/api-client";
import { heldAsRunning } from "../../../../features/batchgeneration/utils/heldAsRunning";

const batchOf = (children: Array<{ status: string; heldStage?: string | null }>): QuestionGenerationBatchResponse =>
  // Only the children's status and held stage matter here.
  ({ publicId: "b", status: "RUNNING", children: children.map((child, at) => ({ jobPublicId: `j${at}`, ...child })) }) as unknown as QuestionGenerationBatchResponse;

describe("heldAsRunning", () => {
  it("shows a job held at a step as running and leaves the jobs waiting for their turn", () => {
    const shown = heldAsRunning(batchOf([{ status: "PENDING", heldStage: "0:WRITTEN" }, { status: "PENDING", heldStage: null }]));
    expect(shown.children.map((job) => job.status)).toEqual(["RUNNING", "PENDING"]);
  });

  it("returns the same batch when nothing is held", () => {
    const batch = batchOf([{ status: "RUNNING" }]);
    expect(heldAsRunning(batch)).toBe(batch);
  });
});

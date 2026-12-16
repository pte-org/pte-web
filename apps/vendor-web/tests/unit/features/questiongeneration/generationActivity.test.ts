import { describe, expect, it } from "vitest";
import type {
  QuestionGenerationBatchResponse,
  QuestionGenerationJobResponse,
} from "@pte/api-client";
import { pickGenerationActivity } from "../../../../features/questiongeneration/utils/generationActivity";

const hrefs = { job: (id: string) => `/job/${id}`, batch: (id: string) => `/batch/${id}` };
// Only the fields the sidebar item reads are filled in.
const job = (status: string) =>
  ({
    publicId: "j1",
    taskType: "READ_ALOUD",
    status,
    succeededCount: 1,
    failedCount: 0,
    requestedCount: 3,
  }) as unknown as QuestionGenerationJobResponse;
const batch = (status: string) =>
  ({
    publicId: "b1",
    status,
    succeededCount: 4,
    failedCount: 1,
    totalRequested: 7,
  }) as unknown as QuestionGenerationBatchResponse;

describe("sidebar generation activity", () => {
  it("shows an open batch with its overall progress", () => {
    expect(pickGenerationActivity([job("RUNNING")], batch("RUNNING"), hrefs)).toEqual({
      kind: "batch",
      taskType: null,
      href: "/batch/b1",
      done: 5,
      total: 7,
      paused: false,
    });
  });

  it("keeps a paused batch in place, marked paused", () => {
    expect(pickGenerationActivity([], batch("PAUSED"), hrefs)?.paused).toBe(true);
    expect(pickGenerationActivity([], batch("PAUSING"), hrefs)?.paused).toBe(true);
  });

  it("falls back to a running single job when no batch is open", () => {
    expect(
      pickGenerationActivity([job("COMPLETED"), job("RUNNING")], batch("COMPLETED"), hrefs),
    ).toEqual({
      kind: "job",
      taskType: "READ_ALOUD",
      href: "/job/j1",
      done: 1,
      total: 3,
      paused: false,
    });
  });

  it("keeps a batch the server finished while its replay still plays, counted as on screen", () => {
    const finished = {
      ...batch("COMPLETED"),
      succeededCount: 2,
      failedCount: 0,
      cancelledCount: 0,
      openCount: 0,
      totalRequested: 2,
      children: [
        { jobPublicId: "c1", status: "COMPLETED", succeededCount: 1, failedCount: 0, requestedCount: 1 },
        { jobPublicId: "c2", status: "COMPLETED", succeededCount: 1, failedCount: 0, requestedCount: 1 },
      ],
    } as unknown as QuestionGenerationBatchResponse;

    expect(pickGenerationActivity([], finished, hrefs, { replaying: new Set(["c2"]), paused: false })).toEqual({
      kind: "batch",
      taskType: null,
      href: "/batch/b1",
      done: 1,
      total: 2,
      paused: false,
    });
    expect(pickGenerationActivity([], finished, hrefs, { replaying: new Set(["c2"]), paused: true })?.paused).toBe(true);
    // The replay is over (nothing kept): the finished batch leaves the sidebar.
    expect(pickGenerationActivity([], finished, hrefs, null)).toBeNull();
  });

  it("is hidden when nothing runs", () => {
    expect(pickGenerationActivity([job("COMPLETED")], null, hrefs)).toBeNull();
  });
});

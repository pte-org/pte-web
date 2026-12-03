import { describe, expect, it } from "vitest";
import { opensLive } from "../../../../features/batchgeneration/utils/replayingJobs";

describe("jobs held as running while their replay plays", () => {
  it("watches a job opened while it ran", () => {
    expect(opensLive("RUNNING")).toBe(true);
    expect(opensLive("PENDING")).toBe(true);
  });

  it("never holds a job first opened after the server finished it, so it stays finished when opened", () => {
    expect(opensLive("COMPLETED")).toBe(false);
    expect(opensLive("FAILED")).toBe(false);
    expect(opensLive("CANCELLED")).toBe(false);
    expect(opensLive(undefined)).toBe(false);
  });
});

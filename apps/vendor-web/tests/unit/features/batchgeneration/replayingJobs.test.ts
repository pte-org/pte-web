import { describe, expect, it } from "vitest";
import { opensLive, replayingJobs } from "../../../../features/batchgeneration/utils/replayingJobs";

describe("jobs held as running while their replay plays", () => {
  it("holds a job opened while it ran until its replay has played to the end", () => {
    expect(opensLive("RUNNING")).toBe(true);
    expect(opensLive("PENDING")).toBe(true);
    expect([...replayingJobs(new Set(["a"]), new Set())]).toEqual(["a"]);
    expect([...replayingJobs(new Set(["a"]), new Set(["a"]))]).toEqual([]);
  });

  it("never holds a job first opened after the server finished it, so it stays finished when opened", () => {
    expect(opensLive("COMPLETED")).toBe(false);
    expect(opensLive("FAILED")).toBe(false);
    expect(opensLive("CANCELLED")).toBe(false);
    expect(opensLive(undefined)).toBe(false);
  });
});

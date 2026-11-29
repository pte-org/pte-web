import { describe, expect, it } from "vitest";
import {
  isInvalidPartMinutes,
  isSharedClockSection,
  partTimesOf,
  partTimesPayload,
} from "../../../../../features/hostTemplates/utils/partTimes";

describe("host template part times", () => {
  it("times Reading and Listening as whole parts only", () => {
    expect(["READING", "LISTENING", "SPEAKING", "WRITING"].map(isSharedClockSection)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it("round-trips the server's seconds through the minutes fields", () => {
    const draft = partTimesOf({ readingSeconds: 1740, listeningSeconds: 1920 });
    expect(draft).toEqual({ readingMinutes: "29", listeningMinutes: "32" });
    expect(partTimesPayload(draft)).toEqual({ readingSeconds: 1740, listeningSeconds: 1920 });
  });

  it("leaves out a field that is empty or under a minute and flags only the filled one", () => {
    expect(partTimesPayload({ readingMinutes: "", listeningMinutes: "0" })).toEqual({
      readingSeconds: undefined,
      listeningSeconds: undefined,
    });
    expect(isInvalidPartMinutes("")).toBe(false);
    expect(isInvalidPartMinutes("0")).toBe(true);
  });
});

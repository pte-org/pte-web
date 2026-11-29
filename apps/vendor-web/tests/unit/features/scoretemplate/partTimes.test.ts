import { describe, expect, it } from "vitest";
import { createDraftSnapshot } from "../../../../features/scoretemplate/draftSnapshot";
import {
  isInvalidPartMinutes,
  isSharedClockSection,
  partTimesOf,
  partTimesPayload,
  toPartSeconds,
} from "../../../../features/scoretemplate/partTimes";

describe("part times", () => {
  it("times Reading and Listening as whole parts, Speaking and Writing per task type", () => {
    expect(isSharedClockSection("READING")).toBe(true);
    expect(isSharedClockSection("LISTENING")).toBe(true);
    expect(isSharedClockSection("SPEAKING")).toBe(false);
    expect(isSharedClockSection("WRITING")).toBe(false);
  });

  it("shows the server's seconds as minutes, and nothing when unset", () => {
    expect(partTimesOf({ readingSeconds: 1800, listeningSeconds: 1950 })).toEqual({
      readingMinutes: "30",
      listeningMinutes: "32.5",
    });
    expect(partTimesOf({ readingSeconds: null, listeningSeconds: undefined })).toEqual({
      readingMinutes: "",
      listeningMinutes: "",
    });
  });

  it("sends whole seconds and leaves out an empty or too small field", () => {
    expect(toPartSeconds("29.5")).toBe(1770);
    expect(toPartSeconds("29,5")).toBe(1770);
    expect(partTimesPayload({ readingMinutes: "", listeningMinutes: "0.5" })).toEqual({
      readingSeconds: undefined,
      listeningSeconds: undefined,
    });
    expect(partTimesPayload({ readingMinutes: "30", listeningMinutes: "32" })).toEqual({
      readingSeconds: 1800,
      listeningSeconds: 1920,
    });
  });

  it("flags a filled field under a minute, never an empty one", () => {
    expect(isInvalidPartMinutes("")).toBe(false);
    expect(isInvalidPartMinutes("0.5")).toBe(true);
    expect(isInvalidPartMinutes("abc")).toBe(true);
    expect(isInvalidPartMinutes("1")).toBe(false);
  });

  it("counts a changed part time as an unsaved change", () => {
    const saved = createDraftSnapshot("PTE", [], { readingMinutes: "30", listeningMinutes: "32" });
    const edited = createDraftSnapshot("PTE", [], { readingMinutes: "29", listeningMinutes: "32" });
    expect(edited).not.toBe(saved);
  });
});

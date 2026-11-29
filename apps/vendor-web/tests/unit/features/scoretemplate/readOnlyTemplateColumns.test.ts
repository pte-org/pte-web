import { describe, expect, it } from "vitest";
import {
  formatCountRange,
  formatDuration,
} from "../../../../features/scoretemplate/components/readOnlyTemplateColumns";

describe("formatDuration", () => {
  it("keeps short times in seconds", () => {
    expect(formatDuration(35, "seconds", "minutes")).toBe("35 seconds");
    expect(formatDuration(40, "giây", "phút")).toBe("40 giây");
  });

  it("turns whole minutes into minutes", () => {
    expect(formatDuration(120, "seconds", "minutes")).toBe("2 minutes");
    expect(formatDuration(600, "seconds", "minutes")).toBe("10 minutes");
    expect(formatDuration(1200, "giây", "phút")).toBe("20 phút");
  });

  it("keeps a time that is not a whole number of minutes in seconds", () => {
    expect(formatDuration(90, "seconds", "minutes")).toBe("90 seconds");
  });

  it("returns null when there is no time", () => {
    expect(formatDuration(0, "seconds", "minutes")).toBeNull();
  });
});

describe("formatCountRange", () => {
  it("shows one number when the minimum is the maximum", () => {
    expect(formatCountRange(2, 2)).toBe("2");
  });

  it("shows a range otherwise", () => {
    expect(formatCountRange(6, 7)).toBe("6 – 7");
  });
});

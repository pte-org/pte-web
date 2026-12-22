import { describe, expect, it } from "vitest";
import { dateRangeDays, normalizeDateRange } from "../../../src/utils/normalizeDateRange";

const FALLBACK = { from: "2026-11-23", to: "2026-12-22" };
const OPTIONS = { today: "2026-12-22", maxDays: 366, fallback: FALLBACK };

describe("normalizeDateRange", () => {
  it("keeps a valid past range as is", () => {
    expect(normalizeDateRange({ from: "2026-09-01", to: "2026-09-30" }, OPTIONS)).toEqual({
      from: "2026-09-01",
      to: "2026-09-30",
    });
  });

  it.each([
    [{}],
    [{ from: "2026-09-01" }],
    [{ to: "2026-09-30" }],
    [{ from: "2026-9-1", to: "2026-09-30" }],
    [{ from: "2026-02-30", to: "2026-03-10" }],
    [{ from: "yesterday", to: "today" }],
    [{ from: null, to: null }],
  ])("falls back when an end is missing or not a real date: %j", (raw) => {
    expect(normalizeDateRange(raw, OPTIONS)).toBe(FALLBACK);
  });

  it("swaps reversed ends", () => {
    expect(normalizeDateRange({ from: "2026-09-30", to: "2026-09-01" }, OPTIONS)).toEqual({
      from: "2026-09-01",
      to: "2026-09-30",
    });
  });

  it("pulls a future end back to today, and a fully future range to today only", () => {
    expect(normalizeDateRange({ from: "2026-12-01", to: "2027-01-10" }, OPTIONS)).toEqual({
      from: "2026-12-01",
      to: "2026-12-22",
    });
    expect(normalizeDateRange({ from: "2027-01-01", to: "2027-01-10" }, OPTIONS)).toEqual({
      from: "2026-12-22",
      to: "2026-12-22",
    });
  });

  it("shortens an over-long range from its start", () => {
    const range = normalizeDateRange({ from: "2020-01-01", to: "2026-12-22" }, OPTIONS);

    expect(range.to).toBe("2026-12-22");
    expect(dateRangeDays(range)).toBe(366);
  });
});

describe("dateRangeDays", () => {
  it("counts both ends", () => {
    expect(dateRangeDays({ from: "2026-12-22", to: "2026-12-22" })).toBe(1);
    expect(dateRangeDays({ from: "2026-09-01", to: "2026-09-30" })).toBe(30);
  });
});

import { describe, expect, it } from "vitest";
import { selectedPresetKey, standardDateRangePresets } from "../../../src/components/DateRangeFilter";

const LABELS = { today: "today", last7: "7", last30: "30", thisMonth: "month" };

describe("standardDateRangePresets", () => {
  // 2026-10-29 03:00 UTC is 10:00 on the same day in Vietnam.
  const now = new Date("2026-10-29T03:00:00Z");

  it("offers today, the last 7 days, the last 30 days and this month, ending today in Vietnam", () => {
    expect(standardDateRangePresets(now, LABELS)).toEqual([
      { key: "today", label: "today", from: "2026-10-29", to: "2026-10-29" },
      { key: "last7", label: "7", from: "2026-10-23", to: "2026-10-29" },
      { key: "last30", label: "30", from: "2026-09-30", to: "2026-10-29" },
      { key: "thisMonth", label: "month", from: "2026-10-01", to: "2026-10-29" },
    ]);
  });

  it("uses the Vietnam calendar day, which is already tomorrow late in the evening UTC", () => {
    const late = new Date("2026-10-29T20:00:00Z"); // 03:00 on the 30th in Vietnam
    expect(standardDateRangePresets(late, LABELS)[3]).toMatchObject({ from: "2026-10-01", to: "2026-10-30" });
  });
});

describe("selectedPresetKey", () => {
  // On the first of the month "Today" and "This month" cover the same single day.
  const firstOfMonth = standardDateRangePresets(new Date("2026-12-01T03:00:00Z"), LABELS);
  const day = { from: "2026-12-01", to: "2026-12-01" };

  it("lights only the chip that was clicked when two chips cover the same days", () => {
    expect(selectedPresetKey(firstOfMonth, day, "thisMonth")).toBe("thisMonth");
    expect(selectedPresetKey(firstOfMonth, day, "today")).toBe("today");
  });

  it("lights the first matching chip for a range picked in the calendar, and none for another range", () => {
    expect(selectedPresetKey(firstOfMonth, day, null)).toBe("today");
    expect(selectedPresetKey(firstOfMonth, { from: "2026-11-01", to: "2026-11-03" }, "today")).toBeNull();
  });
});

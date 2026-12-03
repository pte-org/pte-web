import { describe, expect, it } from "vitest";
import {
  formatDateTime,
  formatElapsed,
  hoursUntil,
  slaWindowHours,
} from "../../../../features/commercialization/applicationFormat";

const NOW = Date.parse("2026-12-02T17:05:00Z");
const ago = (ms: number): string => new Date(NOW - ms).toISOString();
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
// Built from local clock parts so the expected text does not depend on the time zone the tests run in.
const LOCAL_MOMENT = new Date(2026, 11, 3, 0, 1, 49).toISOString();

describe("formatDateTime", () => {
  it("shows the date and then the time to the minute, in Vietnamese order", () => {
    expect(formatDateTime(LOCAL_MOMENT, "vi")).toBe("03/12/2026 · 00:01");
  });

  it("uses a short month name in English and never shows seconds", () => {
    const text = formatDateTime(LOCAL_MOMENT, "en");

    expect(text).toBe("3 Dec 2026 · 00:01");
    expect(text).not.toMatch(/\d{2}:\d{2}:\d{2}/);
  });

  it("is a dash for something that is not a date", () => {
    expect(formatDateTime("not a date", "vi")).toBe("—");
  });
});

describe("formatElapsed", () => {
  it("says it just happened for under a minute, in either language", () => {
    expect(formatElapsed(ago(0), "vi", NOW)).toBe("Vừa xong");
    expect(formatElapsed(ago(59 * SECOND), "vi", NOW)).toBe("Vừa xong");
    expect(formatElapsed(ago(30 * SECOND), "en", NOW)).toBe("Just now");
  });

  it("counts a clock that runs slightly behind as just now rather than the future", () => {
    expect(formatElapsed(new Date(NOW + 5 * SECOND).toISOString(), "vi", NOW)).toBe("Vừa xong");
  });

  it("counts minutes, hours and days after that", () => {
    expect(formatElapsed(ago(MINUTE), "vi", NOW)).toContain("1 phút");
    expect(formatElapsed(ago(5 * MINUTE), "vi", NOW)).toContain("5 phút");
    expect(formatElapsed(ago(3 * HOUR), "vi", NOW)).toContain("3 giờ");
    expect(formatElapsed(ago(72 * HOUR), "vi", NOW)).toContain("3 ngày");
  });
});

describe("hoursUntil", () => {
  it("counts whole hours left and goes negative once the deadline has passed", () => {
    expect(hoursUntil(new Date(NOW + 71.5 * HOUR).toISOString(), NOW)).toBe(71);
    expect(hoursUntil(new Date(NOW - 2 * HOUR).toISOString(), NOW)).toBe(-2);
  });
});

describe("slaWindowHours", () => {
  const received = new Date(2026, 11, 3, 0, 1, 49).toISOString();
  const due = (hours: number): string => new Date(new Date(received).getTime() + hours * HOUR).toISOString();

  it("is the whole hours from receipt to the due time, whatever the platform setting is", () => {
    expect(slaWindowHours(received, due(72))).toBe(72);
    expect(slaWindowHours(received, due(24))).toBe(24);
    expect(slaWindowHours(received, due(168))).toBe(168);
  });

  it("is nothing for a reviewed application, or for dates that make no sense", () => {
    expect(slaWindowHours(received, null)).toBeNull();
    expect(slaWindowHours(received, received)).toBeNull();
    expect(slaWindowHours(received, due(-5))).toBeNull();
    expect(slaWindowHours("garbage", due(72))).toBeNull();
  });
});

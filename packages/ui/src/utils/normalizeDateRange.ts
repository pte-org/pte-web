import type { DateRangeValue } from "../components/DateRangePicker";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface NormalizeDateRangeOptions {
  /** Today (`yyyy-MM-dd`) on the calendar the range is read in; a later end is pulled back to it. */
  today: string;
  /** Longest allowed range in inclusive days; a longer one keeps its end and moves its start. */
  maxDays: number;
  /** Used when either end is missing or not a real calendar date. */
  fallback: DateRangeValue;
}

function toUtcDay(value: string): number | null {
  if (!ISO_DATE.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  // Date.parse rolls 2026-02-30 over to March: a round trip rejects such impossible dates.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) return null;
  return time;
}

function fromUtcDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

/**
 * Turns untrusted range input (URL parameters, a picker) into a range a server will accept: real
 * dates, start not after end, end not after today, at most `maxDays` days. Reversed ends are swapped
 * rather than rejected, so a hand-edited link still shows something sensible.
 */
export function normalizeDateRange(
  raw: { from?: string | null; to?: string | null },
  { today, maxDays, fallback }: NormalizeDateRangeOptions,
): DateRangeValue {
  const fromTime = raw.from ? toUtcDay(raw.from) : null;
  const toTime = raw.to ? toUtcDay(raw.to) : null;
  const todayTime = toUtcDay(today);
  if (fromTime === null || toTime === null || todayTime === null) return fallback;

  const end = Math.min(Math.max(fromTime, toTime), todayTime);
  const start = Math.min(Math.min(fromTime, toTime), end);
  const earliest = end - (maxDays - 1) * MS_PER_DAY;
  return { from: fromUtcDay(Math.max(start, earliest)), to: fromUtcDay(end) };
}

/** Inclusive number of days of a valid range (1 for a single day). */
export function dateRangeDays(range: DateRangeValue): number {
  const from = toUtcDay(range.from);
  const to = toUtcDay(range.to);
  if (from === null || to === null) return 0;
  return Math.round((to - from) / MS_PER_DAY) + 1;
}

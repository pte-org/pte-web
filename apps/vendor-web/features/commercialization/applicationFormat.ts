const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_MINUTE = 60 * 1000;
const HOURS_PER_DAY = 24;

/** The locale tag used for dates and numbers on admin screens. */
export const dateLocaleTag = (locale: string): string => (locale === "vi" ? "vi-VN" : "en-GB");

/**
 * A moment as "03/12/2026 · 00:01" (Vietnamese) or "3 Dec 2026 · 00:01": date, then time to the minute, the same
 * short form as the exam template screens. A dash when the value is not a date.
 */
export const formatDateTime = (value: string, locale: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const tag = dateLocaleTag(locale);
  const day = new Intl.DateTimeFormat(
    tag,
    locale === "vi" ? { day: "2-digit", month: "2-digit", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" },
  ).format(date);
  const time = new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${day} · ${time}`;
};

const JUST_NOW: Record<string, string> = { vi: "Vừa xong", en: "Just now" };

/**
 * "5 minutes ago" / "2 hours ago" / "3 days ago" in the reader's language, counted from {@code nowMs}; "Just now"
 * for under a minute (the browser's own wording for "this minute" reads like a machine translation).
 */
export const formatElapsed = (value: string, locale: string, nowMs: number): string => {
  const elapsedMs = Math.max(0, nowMs - new Date(value).getTime());
  if (elapsedMs < MS_PER_MINUTE) return JUST_NOW[locale] ?? JUST_NOW.en;
  const hours = Math.floor(elapsedMs / MS_PER_HOUR);
  const formatter = new Intl.RelativeTimeFormat(dateLocaleTag(locale), { numeric: "auto" });
  if (hours >= HOURS_PER_DAY * 2)
    return formatter.format(-Math.floor(hours / HOURS_PER_DAY), "day");
  if (hours >= 1) return formatter.format(-hours, "hour");
  return formatter.format(-Math.floor(elapsedMs / MS_PER_MINUTE), "minute");
};

export const formatHours = (hours: number, locale: string): string =>
  new Intl.NumberFormat(dateLocaleTag(locale), {
    style: "unit",
    unit: "hour",
    unitDisplay: "long",
  }).format(hours);

/**
 * Length of the response window in whole hours: from when the application arrived to its due time. Null when there
 * is no due time (a reviewed application) or the dates make no sense. Read from the application rather than assumed,
 * because the window is a platform setting an admin can change.
 */
export const slaWindowHours = (submittedAt: string, dueAt: string | null): number | null => {
  if (!dueAt) return null;
  const hours = Math.round((new Date(dueAt).getTime() - new Date(submittedAt).getTime()) / MS_PER_HOUR);
  return Number.isFinite(hours) && hours > 0 ? hours : null;
};

/** Whole hours left until {@code dueAt}; negative once the deadline has passed. */
export const hoursUntil = (dueAt: string, nowMs: number): number =>
  Math.floor((new Date(dueAt).getTime() - nowMs) / MS_PER_HOUR);

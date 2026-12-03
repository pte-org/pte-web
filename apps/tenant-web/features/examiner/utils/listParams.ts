/** A `YYYY-MM-DD` query value naming a real calendar day, otherwise empty. */
export function parseDateQuery(value: string | null): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? value
    : "";
}

/** The instant a picked day starts, or with `endExclusive` the instant the following day starts. */
export function toQueueBoundary(value: string, endExclusive: boolean): string | undefined {
  if (!parseDateQuery(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (endExclusive) date.setDate(date.getDate() + 1);
  return date.toISOString();
}

export function formatAssignedAt(value: string, locale: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

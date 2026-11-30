/** A template's audit time as "12/11/2026 · 15:08" (Vietnamese) or "12 Nov 2026 · 15:08"; a dash when the server sent none. */
export const formatTemplateTimestamp = (
  instant: string | null | undefined,
  locale: string,
): string => {
  if (!instant) return "—";
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return "—";
  const tag = locale === "vi" ? "vi-VN" : "en-GB";
  const day = new Intl.DateTimeFormat(
    tag,
    locale === "vi" ? { day: "2-digit", month: "2-digit", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" },
  ).format(date);
  const time = new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${day} · ${time}`;
};

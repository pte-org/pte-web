import type { BusyMember } from "@pte/api-client";

/** ISO instant of a form or API date-time, or null when it is empty or not a date. */
export function toInstant(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** The first overlapping exam of each busy person, keyed by their public id. */
export function busyById(members: readonly BusyMember[] | undefined): ReadonlyMap<string, BusyMember> {
  const byId = new Map<string, BusyMember>();
  for (const member of members ?? []) {
    if (!byId.has(member.memberPublicId)) byId.set(member.memberPublicId, member);
  }
  return byId;
}

const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };
const DAY: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit" };

/** "Exam A (09:00–10:00 10/01)": the clashing exam and when it runs, in the viewer's locale. */
export function describeBusy(busy: BusyMember, locale: string): string {
  const opens = new Date(busy.opensAt);
  const closes = new Date(busy.closesAt);
  const time = new Intl.DateTimeFormat(locale, TIME);
  const day = new Intl.DateTimeFormat(locale, DAY);
  return `${busy.sessionName} (${time.format(opens)}–${time.format(closes)} ${day.format(opens)})`;
}

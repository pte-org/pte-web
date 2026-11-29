import type { ScoreTemplateResponse } from "@pte/api-client";

/** Parts timed as a whole: their items share one clock instead of each having its own prep and response time. */
export const SHARED_CLOCK_SECTIONS: ReadonlySet<string> = new Set(["READING", "LISTENING"]);

const SECONDS_PER_MINUTE = 60;
/** The server refuses a part time under one minute. */
export const MIN_PART_MINUTES = 1;

export interface PartTimesDraft {
  readingMinutes: string;
  listeningMinutes: string;
}

export const isSharedClockSection = (section: string): boolean => SHARED_CLOCK_SECTIONS.has(section);

const toMinutesText = (seconds: number | null | undefined): string =>
  seconds == null ? "" : String(Math.round((seconds / SECONDS_PER_MINUTE) * 10) / 10);

/** Whole seconds for a minutes field; undefined when it is empty or below one minute, so the server keeps its value. */
export const toPartSeconds = (minutes: string): number | undefined => {
  const value = Number(minutes.trim().replace(",", "."));
  if (!minutes.trim() || !Number.isFinite(value) || value < MIN_PART_MINUTES) return undefined;
  return Math.round(value * SECONDS_PER_MINUTE);
};

export const partTimesOf = (template: Pick<ScoreTemplateResponse, "readingSeconds" | "listeningSeconds">): PartTimesDraft => ({
  readingMinutes: toMinutesText(template.readingSeconds),
  listeningMinutes: toMinutesText(template.listeningSeconds),
});

/** The part times to send with a save; a field left empty is left out. */
export const partTimesPayload = (draft: PartTimesDraft): { readingSeconds?: number; listeningSeconds?: number } => ({
  readingSeconds: toPartSeconds(draft.readingMinutes),
  listeningSeconds: toPartSeconds(draft.listeningMinutes),
});

/** A filled field that is not a number of at least one minute. */
export const isInvalidPartMinutes = (minutes: string): boolean =>
  minutes.trim() !== "" && toPartSeconds(minutes) === undefined;

type TimeUnit = "seconds" | "minutes" | "hours";

export interface TimeApproximation {
  /** The bigger unit the value is restated in. */
  unit: "minutes" | "hours" | "days";
  amount: number;
}

const NEXT_UNIT: Record<TimeUnit, { per: number; unit: TimeApproximation["unit"] }> = {
  seconds: { per: 60, unit: "minutes" },
  minutes: { per: 60, unit: "hours" },
  hours: { per: 24, unit: "days" },
};

/** "120 seconds" is 2 minutes, "1440 minutes" 24 hours, "72 hours" 3 days; null when the value is smaller than one of the next unit. */
export const approximateTime = (raw: string, unit: TimeUnit): TimeApproximation | null => {
  const value = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(value)) return null;
  const next = NEXT_UNIT[unit];
  if (value < next.per) return null;
  return { unit: next.unit, amount: Math.round((value / next.per) * 10) / 10 };
};

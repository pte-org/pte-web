import { describe, expect, it } from "vitest";
import { LIMIT_CEILINGS, type GenerationLimit } from "../../../../features/aiadmin/constants";
import { aboveCeiling } from "../../../../features/aiadmin/hooks/useLimitsEditing";

type Field = GenerationLimit["field"];
const [DAILY, LANES] = LIMIT_CEILINGS;
const values = (limit: number, ceiling: number, limitField: Field) => (field: Field): number =>
  field === limitField ? limit : ceiling;
const changing = (...fields: Field[]) => (field: Field): boolean => fields.includes(field);

describe("the per-admin daily limit against the platform's", () => {
  const daily = (perUser: number, global: number) => values(perUser, global, "maxItemsPerUserPerDay");

  it("is refused above the platform's limit once either one is being changed", () => {
    expect(aboveCeiling(DAILY, daily(1000, 300), changing("maxItemsPerUserPerDay"))).toBe(true);
    expect(aboveCeiling(DAILY, daily(100, 50), changing("maxItemsPerDayGlobal"))).toBe(true);
  });

  it("passes when equal or below, when either side is unlimited, and for an older pair nobody touches", () => {
    expect(aboveCeiling(DAILY, daily(300, 300), changing("maxItemsPerUserPerDay"))).toBe(false);
    expect(aboveCeiling(DAILY, daily(1000, 0), changing("maxItemsPerDayGlobal"))).toBe(false);
    expect(aboveCeiling(DAILY, daily(0, 300), changing("maxItemsPerUserPerDay"))).toBe(false);
    expect(aboveCeiling(DAILY, daily(1000, 300), changing())).toBe(false);
  });
});

describe("the lanes of one batch against the platform's", () => {
  const lanes = (perBatch: number, platform: number) => values(perBatch, platform, "maxConcurrentJobsPerBatch");

  it("are refused above the platform's lanes once either one is being changed", () => {
    expect(aboveCeiling(LANES, lanes(4, 3), changing("maxConcurrentJobsPerBatch"))).toBe(true);
    expect(aboveCeiling(LANES, lanes(3, 2), changing("maxConcurrentJobs"))).toBe(true);
  });

  it("pass when equal or below, and for an older pair nobody touches", () => {
    expect(aboveCeiling(LANES, lanes(3, 3), changing("maxConcurrentJobsPerBatch"))).toBe(false);
    expect(aboveCeiling(LANES, lanes(3, 6), changing("maxConcurrentJobs"))).toBe(false);
    expect(aboveCeiling(LANES, lanes(9, 3), changing("pausedBatchExpiryHours"))).toBe(false);
  });
});

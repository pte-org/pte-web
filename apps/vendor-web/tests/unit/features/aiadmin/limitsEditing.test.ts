import { describe, expect, it } from "vitest";
import type { GenerationLimit } from "../../../../features/aiadmin/constants";
import { userAboveGlobal } from "../../../../features/aiadmin/hooks/useLimitsEditing";

type Field = GenerationLimit["field"];
const values = (perUser: number, global: number) => (field: Field): number =>
  field === "maxItemsPerUserPerDay" ? perUser : global;
const changing = (...fields: Field[]) => (field: Field): boolean => fields.includes(field);

describe("the per-admin daily limit against the platform's", () => {
  it("is refused above the platform's limit once either one is being changed", () => {
    expect(userAboveGlobal(values(1000, 300), changing("maxItemsPerUserPerDay"))).toBe(true);
    expect(userAboveGlobal(values(100, 50), changing("maxItemsPerDayGlobal"))).toBe(true);
  });

  it("passes when equal or below, when either side is unlimited, and for an older pair nobody touches", () => {
    expect(userAboveGlobal(values(300, 300), changing("maxItemsPerUserPerDay"))).toBe(false);
    expect(userAboveGlobal(values(1000, 0), changing("maxItemsPerDayGlobal"))).toBe(false);
    expect(userAboveGlobal(values(0, 300), changing("maxItemsPerUserPerDay"))).toBe(false);
    expect(userAboveGlobal(values(1000, 300), changing())).toBe(false);
  });
});

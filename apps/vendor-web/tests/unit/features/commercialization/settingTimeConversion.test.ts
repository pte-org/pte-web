import { describe, expect, it } from "vitest";
import { approximateTime } from "../../../../features/commercialization/settingTimeConversion";

describe("approximateTime", () => {
  it("restates a value in the next bigger unit", () => {
    expect(approximateTime("120", "seconds")).toEqual({ unit: "minutes", amount: 2 });
    expect(approximateTime("1440", "minutes")).toEqual({ unit: "hours", amount: 24 });
    expect(approximateTime("36", "hours")).toEqual({ unit: "days", amount: 1.5 });
  });

  it("says nothing for a value below one of the bigger unit, or one that is not a number", () => {
    expect(approximateTime("59", "seconds")).toBeNull();
    expect(approximateTime("", "hours")).toBeNull();
    expect(approximateTime("abc", "minutes")).toBeNull();
  });
});

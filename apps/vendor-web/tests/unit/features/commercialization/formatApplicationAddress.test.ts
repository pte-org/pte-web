import { describe, expect, it } from "vitest";
import { formatApplicationAddress } from "../../../../features/commercialization/components/ApplicationAddressAndAnswers";

describe("formatApplicationAddress", () => {
  it("joins street, ward and province on one line", () => {
    expect(
      formatApplicationAddress({
        address: "24 Hoàng Hữ Nam",
        wardName: "Phường Hà Giang 1",
        provinceName: "Tỉnh Tuyên Quang",
      }),
    ).toBe("24 Hoàng Hữ Nam, Phường Hà Giang 1, Tỉnh Tuyên Quang");
  });

  it("skips what is missing", () => {
    expect(formatApplicationAddress({ address: null, wardName: "Phường Ba Đình", provinceName: " " })).toBe(
      "Phường Ba Đình",
    );
  });

  it("is null for an application submitted before addresses were collected", () => {
    expect(formatApplicationAddress({ address: null, wardName: null, provinceName: null })).toBeNull();
  });
});

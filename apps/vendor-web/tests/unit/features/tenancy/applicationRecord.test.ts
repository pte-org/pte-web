import { describe, expect, it } from "vitest";
import type { ApplicationAnswer, TenantApplicationResponse } from "@pte/api-client";
import { applicationRecordOf } from "../../../../features/tenancy/applicationRecord";

const ID = "2c0edbd3-bb01-4765-a956-ecfad880334c";

const answer: ApplicationAnswer = {
  questionId: "q-1",
  promptVi: "Năm thành lập",
  promptEn: "Year founded",
  questionType: "YEAR",
  required: true,
  answer: "2015",
  answerLabelVi: null,
  answerLabelEn: null,
};

const application = (overrides: Partial<TenantApplicationResponse>): TenantApplicationResponse =>
  ({
    publicId: ID,
    address: "24 Hoàng Hữ Nam",
    wardName: "Phường Hà Giang 1",
    provinceName: "Tỉnh Tuyên Quang",
    answers: [answer],
    ...overrides,
  }) as TenantApplicationResponse;

describe("applicationRecordOf", () => {
  it("gives the address on one line and the way to the application, which shares the organization's id", () => {
    expect(applicationRecordOf(application({}))).toEqual({
      address: "24 Hoàng Hữ Nam, Phường Hà Giang 1, Tỉnh Tuyên Quang",
      href: `/admin/applications/${ID}`,
    });
  });

  it("still offers the application when it has answers but no address", () => {
    expect(applicationRecordOf(application({ address: null, wardName: null, provinceName: null }))).toEqual({
      address: null,
      href: `/admin/applications/${ID}`,
    });
  });

  it("still offers the application when it has an address but no answers", () => {
    expect(applicationRecordOf(application({ answers: [] }))?.address).toBe(
      "24 Hoàng Hữ Nam, Phường Hà Giang 1, Tỉnh Tuyên Quang",
    );
  });

  it("is nothing when the application could not be read or has neither an address nor answers", () => {
    expect(applicationRecordOf(undefined)).toBeNull();
    expect(
      applicationRecordOf(application({ address: null, wardName: null, provinceName: null, answers: [] })),
    ).toBeNull();
  });
});

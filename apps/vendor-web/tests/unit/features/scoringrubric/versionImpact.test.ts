import { describe, expect, it } from "vitest";
import { describeChange } from "../../../../features/scoringrubric/versionImpact";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";

const T = RUBRIC_EDIT_TEXT.vi;
const change = (path: string, beforeValue: string | null, afterValue: string | null) => ({ path, beforeValue, afterValue });
const names = new Map([["WRITE_ESSAY.CONTENT", "Nội dung"]]);

describe("describeChange", () => {
  it("names the trait and the kind of setting", () => {
    expect(describeChange(change("taskTypes.WRITE_ESSAY.traitScales.CONTENT", "1", "2"), names, T))
      .toEqual({ taskType: "WRITE_ESSAY", what: "Nội dung · thang điểm", before: "1", after: "2" });
  });

  it("shows a gate as on or off", () => {
    const line = describeChange(change("taskTypes.WRITE_ESSAY.gateEnabled.CONTENT", "true", "false"), names, T);
    expect(line).toMatchObject({ what: "Nội dung · điều kiện chặn", before: T.on, after: T.off });
  });

  it("describes a Form band and a system setting in words, and keeps an unknown path as it is", () => {
    expect(describeChange(change("taskTypes.WRITE_ESSAY.formBands[1].minWords", "200", "180"), names, T).what)
      .toBe("Band Form #2 · số từ tối thiểu");
    expect(describeChange(change("taskTypes.WRITE_ESSAY.formBands[0].maxWords", "199", "180"), names, T).what)
      .toBe("Band Form #1 · số từ tối đa");
    expect(describeChange(change("taskTypes.WRITE_ESSAY.formBands[1].band", "2", "4"), names, T).what)
      .toBe("Band Form #2 · mức");
    expect(describeChange(change("azureBandMappingVersion", "1", "2"), names, T))
      .toEqual({ taskType: null, what: "Phiên bản bảng quy đổi Azure", before: "1", after: "2" });
    expect(describeChange(change("catalogVersion", "3", "4"), names, T).what).toBe("Phiên bản danh mục");
    expect(describeChange(change("somethingNew", "1", "2"), names, T).what).toBe("somethingNew");
  });

  it("falls back to the trait key when no name is known", () => {
    expect(describeChange(change("taskTypes.WRITE_ESSAY.traitScales.GRAMMAR", "1", "2"), names, T).what)
      .toBe("GRAMMAR · thang điểm");
  });
});

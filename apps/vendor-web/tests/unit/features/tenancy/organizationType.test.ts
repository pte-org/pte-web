import { describe, expect, it } from "vitest";
import { ORGANIZATION_TYPE_LABELS, organizationTypeLabel } from "../../../../features/tenancy/organizationType";
import { formatStudentCount } from "../../../../features/tenancy/tenantInfoCopy";

describe("organizationTypeLabel", () => {
  it("reads the registration form's spelling and the operator form's spelling as one kind", () => {
    expect(organizationTypeLabel("school", ORGANIZATION_TYPE_LABELS)).toBe("School");
    expect(organizationTypeLabel(" University ", ORGANIZATION_TYPE_LABELS)).toBe("University");
    expect(organizationTypeLabel("TRAINING_CENTER", ORGANIZATION_TYPE_LABELS)).toBe("Training Center");
  });

  it.each(["language-center", "CORPORATE", "other"])("reads the retired kind %s as a training center", (stored) => {
    expect(organizationTypeLabel(stored, ORGANIZATION_TYPE_LABELS)).toBe("Training Center");
  });
});

describe("formatStudentCount", () => {
  it("names what is counted", () => {
    expect(formatStudentCount(50, "học viên")).toBe("50 học viên");
  });
});

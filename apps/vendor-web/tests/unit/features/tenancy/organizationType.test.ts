import { describe, expect, it } from "vitest";
import { ORGANIZATION_TYPE_LABELS, organizationTypeLabel } from "../../../../features/tenancy/organizationType";
import { formatStudentCount } from "../../../../features/tenancy/tenantInfoCopy";

describe("organizationTypeLabel", () => {
  it("reads the registration form's spelling and the operator form's spelling as one kind", () => {
    expect(organizationTypeLabel("training-center", ORGANIZATION_TYPE_LABELS)).toBe("Training Center");
    expect(organizationTypeLabel("TRAINING_CENTER", ORGANIZATION_TYPE_LABELS)).toBe("Training Center");
    expect(organizationTypeLabel(" Language-Center ", ORGANIZATION_TYPE_LABELS)).toBe("Language center");
  });

  it("shows an unknown kind as it was stored rather than hiding it", () => {
    expect(organizationTypeLabel("franchise", ORGANIZATION_TYPE_LABELS)).toBe("franchise");
  });
});

describe("formatStudentCount", () => {
  it("names what is counted", () => {
    expect(formatStudentCount(50, "học viên")).toBe("50 học viên");
  });
});

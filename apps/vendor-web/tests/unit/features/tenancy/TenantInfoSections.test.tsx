import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TenantInfoSections } from "../../../../features/tenancy/components/TenantInfoSections";
import type { Tenant } from "../../../../features/tenancy/types";

const text = {
  GROUP_ORGANIZATION: "Tổ chức",
  GROUP_PLAN: "Sức chứa",
  GROUP_IDENTITY: "Định danh",
  ID_LABEL: "ID tổ chức",
  CODE_LABEL: "Mã tổ chức",
  ORGANIZATION_TYPE_LABEL: "Loại tổ chức",
  TAX_CODE_LABEL: "Mã số thuế",
  STUDENT_LIMIT_LABEL: "Giới hạn học viên",
  EMPTY_VALUE: "—",
};

const tenant = {
  id: "2c0edbd3-bb01-4765-a956-ecfad880334c",
  code: "LOLISUKI182",
  taxCode: "0312345678",
  seatsTotal: 50,
} as Tenant;

const render = (record: { address: string | null; href: string } | null): string =>
  renderToStaticMarkup(
    <TenantInfoSections
      tenant={tenant}
      text={text}
      organizationType="Training Center"
      studentsUnit="học viên"
      record={record}
      applicationText={{ ADDRESS: "Địa chỉ", NOT_PROVIDED: "Chưa cung cấp" }}
    />,
  );

describe("TenantInfoSections", () => {
  it("shows a label for the kind and a counted unit, never the stored slug or a bare number", () => {
    const html = render(null);
    expect(html).toContain("Training Center");
    expect(html).toContain("50 học viên");
    expect(html).not.toContain("training-center");
  });

  it("leaves the address out when the organization has no application to show", () => {
    expect(render(null)).not.toContain("Địa chỉ");
  });

  it("shows the address, or says it was not provided", () => {
    expect(render({ address: "24 Hoàng Hữ Nam", href: "/admin/applications/x" })).toContain("24 Hoàng Hữ Nam");
    expect(render({ address: null, href: "/admin/applications/x" })).toContain("Chưa cung cấp");
  });

  it("keeps the technical identifiers last", () => {
    const html = render(null);
    expect(html.indexOf("Mã số thuế")).toBeLessThan(html.indexOf("ID tổ chức"));
    expect(html).toContain(tenant.id);
    expect(html).toContain(tenant.code);
  });
});

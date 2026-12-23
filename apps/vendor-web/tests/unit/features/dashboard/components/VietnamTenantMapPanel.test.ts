import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminDashboardResponse } from "@pte/api-client";
import { LocaleProvider } from "@pte/ui";
import { VietnamTenantMapPanel } from "../../../../../features/dashboard/components/VietnamTenantMapPanel";
import { makeAdminDashboard } from "../testing/fixtures";

const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const markup = (section: AdminDashboardResponse["tenants"]): string =>
  renderToStaticMarkup(
    createElement(
      LocaleProvider,
      null,
      createElement(VietnamTenantMapPanel, { section, onRetry: () => undefined }),
    ),
  );

const render = (section: AdminDashboardResponse["tenants"]): string =>
  // The provider starts in Vietnamese on a server render.
  textOf(
    renderToStaticMarkup(
      createElement(
        LocaleProvider,
        null,
        createElement(VietnamTenantMapPanel, { section, onRetry: () => undefined }),
      ),
    ),
  );

const withProvinces = (
  byProvince: { provinceCode: string | null; provinceName: string | null; count: number }[],
) => {
  const tenants = makeAdminDashboard().tenants;
  if (tenants.status !== "OK") throw new Error("fixture tenants must be OK");
  return { status: "OK" as const, data: { ...tenants.data, byProvince } };
};

describe("VietnamTenantMapPanel", () => {
  it("lists provinces most first and names the tenants without a province", () => {
    const text = render(makeAdminDashboard().tenants);

    expect(text).toMatch(/Thành phố Hồ Chí Minh 30 .*Thành phố Hà Nội 15/);
    expect(text).toContain("5 tổ chức chưa khai báo tỉnh/thành");
  });

  it("sums the provinces past the display limit into one line", () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({
      provinceCode: String(i),
      provinceName: `Province ${i}`,
      count: 10 - i,
    }));

    const text = render(withProvinces(rows));

    expect(text).toContain("Province 7");
    // Province 8 still gets a map dot (with a hover title), but no row in the list.
    expect(text).not.toMatch(/Province 8 2/);
    expect(text).toContain("3 tổ chức ở các tỉnh/thành khác");
  });

  it("shows an honest empty state when no tenant gave a province", () => {
    const text = render(withProvinces([{ provinceCode: null, provinceName: null, count: 3 }]));

    expect(text).toContain("Chưa có dữ liệu tỉnh/thành");
    expect(text).not.toContain("chưa khai báo tỉnh/thành");
  });

  it("draws one hover-titled dot per located province on a map that keeps Hoang Sa and Truong Sa", () => {
    const html = markup(makeAdminDashboard().tenants);

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Thành phố Hồ Chí Minh: 30 tổ chức"');
    expect(html).toContain("<title>Thành phố Hồ Chí Minh: 30 tổ chức</title>");
    expect(html).toContain("<title>Thành phố Hà Nội: 15 tổ chức</title>");
    expect(html.match(/<title>/g)).toHaveLength(2);
    expect(textOf(html)).toContain("QĐ. Hoàng Sa");
    expect(textOf(html)).toContain("QĐ. Trường Sa");
  });

  it("keeps a province the map has no coordinates for in the list, without a dot", () => {
    const html = markup(
      withProvinces([{ provinceCode: "999", provinceName: "Tỉnh Mới", count: 4 }]),
    );

    expect(textOf(html)).toContain("Tỉnh Mới 4");
    expect(html).not.toContain("<title>");
  });
});

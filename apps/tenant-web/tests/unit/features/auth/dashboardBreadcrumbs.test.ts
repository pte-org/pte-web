import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useDashboardBreadcrumbItems } from "../../../../../../packages/ui/src/layouts/DashboardBreadcrumbContext";

function labelsOf(pathname: string, parentHref: string): string[] {
  let labels: string[] = [];
  const Probe = (): null => {
    labels = useDashboardBreadcrumbItems(pathname, { label: "Marking queue", href: parentHref }, "Details").map(
      (item) => String(item.label),
    );
    return null;
  };
  renderToStaticMarkup(createElement(Probe));
  return labels;
}

describe("dashboard breadcrumbs under a sidebar link that carries a query", () => {
  it("shows none on the page the link opens", () => {
    expect(labelsOf("/examiner/work", "/examiner/work?status=ALL")).toEqual([]);
  });

  it("still shows the way back on a page below it", () => {
    expect(labelsOf("/examiner/work/s1", "/examiner/work?status=ALL")).toEqual(["Marking queue", "Details"]);
  });
});

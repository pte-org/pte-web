import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { TenantApplicationResponse } from "@pte/api-client";
import { ADMIN_APPLICATION_DETAIL_TEXT } from "../../../../features/commercialization/constants";
import { ApplicationReviewSidebar } from "../../../../features/commercialization/components/ApplicationReviewSidebar";
import { TAX_LOOKUP_URL } from "../../../../features/commercialization/applicationReviewLinks";

const SUBMITTED = new Date(2026, 11, 3, 0, 1, 49).toISOString();
const NOW = new Date(2026, 11, 3, 0, 2, 0).getTime();
const HOUR = 3600 * 1000;
/** The response window runs from receipt to this due time. */
const dueAfter = (hours: number): string => new Date(new Date(SUBMITTED).getTime() + hours * HOUR).toISOString();

const application = (overrides: Partial<TenantApplicationResponse>): TenantApplicationResponse =>
  ({
    status: "PENDING",
    submittedAt: SUBMITTED,
    reviewedAt: null,
    reviewedBy: null,
    rejectReason: null,
    responseDueAt: dueAfter(72),
    ...overrides,
  }) as TenantApplicationResponse;

const render = (value: TenantApplicationResponse): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <ApplicationReviewSidebar application={value} text={ADMIN_APPLICATION_DETAIL_TEXT} nowMs={NOW} />
    </LocaleProvider>,
  );

describe("ApplicationReviewSidebar", () => {
  it("shows when the application was received to the minute, without seconds", () => {
    const html = render(application({}));

    expect(html).toContain("03/12/2026 · 00:01");
    expect(html).not.toContain("00:01:49");
  });

  it("joins the received and decision steps with one thin line, and none after the last step", () => {
    const html = render(application({}));

    expect(html.match(/w-px flex-1 bg-slate-200/g)).toHaveLength(1);
  });

  it("marks a pending decision as waiting and a reviewed one by its outcome", () => {
    expect(render(application({}))).toContain("animate-pulse");
    expect(render(application({ status: "APPROVED", reviewedAt: SUBMITTED }))).toContain("bg-emerald-500 ring-4");
    expect(render(application({ status: "REJECTED", reviewedAt: SUBMITTED, rejectReason: "Thiếu giấy tờ" }))).toContain(
      "Thiếu giấy tờ",
    );
  });

  it("opens the tax code lookup from the review note, in a new tab, without leaking the opener", () => {
    const html = render(application({}));

    expect(html).toContain(`href="${TAX_LOOKUP_URL}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(ADMIN_APPLICATION_DETAIL_TEXT.COMPLIANCE_REVIEW_NOTE);
  });

  it("shows the lookup in the link colour so it reads as something to click", () => {
    const html = render(application({}));
    const link = html.slice(html.indexOf("<a "), html.indexOf("</a>"));

    expect(link).toContain("text-blue-600");
    expect(link).toContain("hover:underline");
    expect(link).not.toContain("text-slate-600");
  });

  it("leaves more room after the received step so the line between the dots is not cramped", () => {
    expect(render(application({}))).toContain("flex-1 pb-5");
  });

  it("takes the length of the response window from the application, not from a fixed number", () => {
    expect(render(application({ responseDueAt: dueAfter(24) }))).toContain("23h / 24h");
    expect(render(application({ responseDueAt: dueAfter(168) }))).toContain("167h / 168h");
    expect(render(application({}))).not.toContain("/ 24h");
  });

  it("no longer claims the tax code format was checked, since nothing checks it", () => {
    const html = render(application({}));

    expect(html).not.toContain("định dạng hợp lệ");
    expect(html).not.toContain("tax code format");
    expect(html).toContain(ADMIN_APPLICATION_DETAIL_TEXT.COMPLIANCE_CODE_VALID);
  });

  it("shows the response time left only while the application is waiting", () => {
    expect(render(application({}))).toContain("71h / 72h");
    expect(render(application({ status: "APPROVED", responseDueAt: null }))).not.toContain("/ 72h");
  });
});

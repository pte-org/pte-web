import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { ApplicationAnswer, TenantApplicationResponse } from "@pte/api-client";
import {
  ApplicationAddress,
  ApplicationAnswers,
} from "../../../../features/commercialization/components/ApplicationAddressAndAnswers";

const answer = (overrides: Partial<ApplicationAnswer>): ApplicationAnswer => ({
  questionId: "q-1",
  promptVi: "Tổ chức thành lập năm nào?",
  promptEn: "What year was it founded?",
  questionType: "YEAR",
  required: true,
  answer: "2015",
  answerLabelVi: null,
  answerLabelEn: null,
  ...overrides,
});

const renderAnswers = (answers: ApplicationAnswer[]): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <ApplicationAnswers answers={answers} />
    </LocaleProvider>,
  );

const application = (overrides: Partial<TenantApplicationResponse>): TenantApplicationResponse =>
  ({ address: null, provinceName: null, wardName: null, answers: [], ...overrides }) as TenantApplicationResponse;

describe("ApplicationAnswers", () => {
  it("shows nothing for an application that has no answers", () => {
    expect(renderAnswers([])).toBe("");
  });

  it("shows each question as it was asked next to its answer", () => {
    const html = renderAnswers([
      answer({}),
      answer({ questionId: "q-2", promptVi: "Bạn dự định dùng để làm gì?", questionType: "LONG_TEXT", answer: "Luyện thi" }),
    ]);

    expect(html).toContain("Tổ chức thành lập năm nào?");
    expect(html).toContain("2015");
    expect(html).toContain("Bạn dự định dùng để làm gì?");
    expect(html).toContain("Luyện thi");
  });

  it("says a skipped question was not answered", () => {
    expect(renderAnswers([answer({ required: false, answer: null })])).toContain("Chưa trả lời");
  });

  it("makes a web link clickable in a new tab without leaking the opener", () => {
    const html = renderAnswers([answer({ questionType: "URL", answer: "https://example.edu.vn" })]);

    expect(html).toContain('href="https://example.edu.vn"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("never turns anything but an http or https address into a link", () => {
    const html = renderAnswers([answer({ questionType: "URL", answer: "javascript:alert(1)" })]);

    expect(html).not.toContain("<a ");
    expect(html).toContain("javascript:alert(1)");
  });

  it("shows the label of a chosen option as it was sent, not the stored value", () => {
    const html = renderAnswers([
      answer({ questionType: "SINGLE_CHOICE", answer: "gt500", answerLabelVi: "Trên 500", answerLabelEn: "Over 500" }),
    ]);

    expect(html).toContain("Trên 500");
    expect(html).not.toContain("gt500");
  });

  it("falls back to the stored value when a choice has no label, and to not answered when skipped", () => {
    expect(renderAnswers([answer({ questionType: "SINGLE_CHOICE", answer: "gt500" })])).toContain("gt500");
    expect(renderAnswers([answer({ questionType: "SINGLE_CHOICE", answer: null })])).toContain("Chưa trả lời");
  });

  it("lays short answers out two to a row and gives long text and links the whole row", () => {
    const html = renderAnswers([
      answer({ questionId: "a", questionType: "YEAR" }),
      answer({ questionId: "b", questionType: "TEXT", answer: "x" }),
      answer({ questionId: "c", questionType: "LONG_TEXT", answer: "long" }),
      answer({ questionId: "d", questionType: "URL", answer: "https://a.vn" }),
    ]);

    expect(html).toContain("sm:grid-cols-2");
    expect(html.match(/sm:col-span-2/g)).toHaveLength(2);
  });

  it("labels the questions in the same quiet style as the organization fields, not in capitals", () => {
    const html = renderAnswers([answer({})]);

    expect(html).toContain("text-xs font-medium text-slate-500");
    expect(html).not.toContain("uppercase");
  });

  it("does not render markup an applicant typed", () => {
    const html = renderAnswers([answer({ questionType: "TEXT", answer: "<img src=x onerror=alert(1)>" })]);

    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });
});

describe("ApplicationAddress", () => {
  const render = (value: TenantApplicationResponse): string =>
    renderToStaticMarkup(
      <LocaleProvider>
        <ApplicationAddress application={value} />
      </LocaleProvider>,
    );

  it("shows the full address on one line", () => {
    const html = render(
      application({ address: "24 Hoàng Hữ Nam", wardName: "Phường Hà Giang 1", provinceName: "Tỉnh Tuyên Quang" }),
    );

    expect(html).toContain("24 Hoàng Hữ Nam, Phường Hà Giang 1, Tỉnh Tuyên Quang");
  });

  it("says so for an application submitted before addresses were collected", () => {
    expect(render(application({}))).toContain("Chưa cung cấp");
  });
});

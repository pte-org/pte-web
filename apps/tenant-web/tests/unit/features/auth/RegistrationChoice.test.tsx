import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { PublicApplicationQuestion } from "@pte/api-client";
import { RegistrationChoice } from "@/features/auth/components/_RegistrationChoice";
import { REGISTRATION_TEXT_VI } from "@/features/auth/registrationVietnamese";

const question = (count: number, required = true): PublicApplicationQuestion => ({
  publicId: "q-1",
  promptVi: "Quy mô học viên",
  promptEn: "Number of learners",
  questionType: "SINGLE_CHOICE",
  minValue: null,
  maxValue: null,
  required,
  options: Array.from({ length: count }, (_, index) => ({
    value: `v${index}`,
    labelVi: `Lựa chọn ${index}`,
    labelEn: `Option ${index}`,
  })),
});

const render = (props: { question: PublicApplicationQuestion; value?: string; error?: string; hint?: string }): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <RegistrationChoice
        id="question-q-1"
        text={REGISTRATION_TEXT_VI}
        question={props.question}
        label="Quy mô học viên"
        optionalHint={props.hint}
        value={props.value ?? ""}
        error={props.error}
        onChange={vi.fn()}
      />
    </LocaleProvider>,
  );

describe("RegistrationChoice", () => {
  it("shows a few options as radio buttons in one labelled group", () => {
    const html = render({ question: question(4) });

    expect(html).toContain("<fieldset");
    expect(html).toContain("<legend");
    expect(html.match(/type="radio"/g)).toHaveLength(4);
    expect(html.match(/name="question-q-1"/g)).toHaveLength(4);
    expect(html).toContain("Lựa chọn 0");
    expect(html).toContain("Lựa chọn 3");
  });

  it("checks only the chosen option and sends the stored value, not the label", () => {
    const html = render({ question: question(3), value: "v1" });

    expect(html.match(/checked=""/g)).toHaveLength(1);
    expect(html).toMatch(/value="v1"[^>]*checked=""|checked=""[^>]*value="v1"/);
    expect(html).not.toContain('value="Lựa chọn 1"');
  });

  it("marks a required group, and shows the optional note and the error", () => {
    expect(render({ question: question(3) })).toContain("*");
    expect(render({ question: question(3, false), hint: "(không bắt buộc)" })).toContain("(không bắt buộc)");

    const failed = render({ question: question(3), error: "Hãy chọn một trong các lựa chọn." });
    expect(failed).toContain("Hãy chọn một trong các lựa chọn.");
    expect(failed).toContain('aria-invalid="true"');
  });

  it("turns a long list into a drop-down instead of a wall of buttons", () => {
    const html = render({ question: question(8) });

    expect(html).not.toContain('type="radio"');
    expect(html).not.toContain("<fieldset");
    expect(html).toContain(REGISTRATION_TEXT_VI.choosePlaceholder);
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { PublicApplicationQuestion } from "@pte/api-client";
import { RegistrationQuestions } from "@/features/auth/components/_RegistrationQuestions";
import { REGISTRATION_TEXT_VI } from "@/features/auth/registrationVietnamese";

const question = (overrides: Partial<PublicApplicationQuestion>): PublicApplicationQuestion => ({
  publicId: "q-1",
  promptVi: "Tổ chức thành lập năm nào?",
  promptEn: "What year was it founded?",
  questionType: "YEAR",
  minValue: null,
  maxValue: null,
  required: true,
  ...overrides,
});

interface RenderOptions {
  questions?: PublicApplicationQuestion[];
  answers?: Record<string, string>;
  errors?: Parameters<typeof RegistrationQuestions>[0]["errors"];
  isLoading?: boolean;
  isError?: boolean;
}

const render = ({ questions = [], answers = {}, errors = {}, isLoading = false, isError = false }: RenderOptions): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <RegistrationQuestions
        text={REGISTRATION_TEXT_VI}
        questions={questions}
        answers={answers}
        errors={errors}
        isLoading={isLoading}
        isError={isError}
        onRetry={vi.fn()}
        onChange={vi.fn()}
        onBlur={vi.fn()}
      />
    </LocaleProvider>,
  );

describe("RegistrationQuestions", () => {
  it("shows nothing when no question is active", () => {
    expect(render({ questions: [] })).toBe("");
  });

  it("shows the prompt in the interface language, required ones marked and optional ones labelled", () => {
    const html = render({
      questions: [
        question({ publicId: "a", required: true }),
        question({ publicId: "b", promptVi: "Website của bạn?", questionType: "URL", required: false }),
      ],
    });

    expect(html).toContain("Tổ chức thành lập năm nào?");
    expect(html).toContain("Website của bạn? (không bắt buộc)");
    expect(html).not.toContain("What year was it founded?");
  });

  it("gives each kind of question the input that fits it", () => {
    const html = render({
      questions: [
        question({ publicId: "year", questionType: "YEAR" }),
        question({ publicId: "count", questionType: "NUMBER" }),
        question({ publicId: "link", questionType: "URL" }),
        question({ publicId: "long", questionType: "LONG_TEXT" }),
      ],
    });

    expect(html.match(/inputMode="numeric"/g)).toHaveLength(2);
    expect(html).toContain('inputMode="url"');
    expect(html).toContain("<textarea");
    expect(html).toContain(REGISTRATION_TEXT_VI.yearPlaceholder);
    expect(html).toContain(REGISTRATION_TEXT_VI.urlPlaceholder);
  });

  it("shows the typed answer and the error under its own question only", () => {
    const html = render({
      questions: [question({ publicId: "year" }), question({ publicId: "other", questionType: "TEXT" })],
      answers: { year: "1800" },
      errors: { year: "answerInvalidYear" },
    });

    expect(html).toContain('value="1800"');
    expect(html.match(new RegExp(REGISTRATION_TEXT_VI.answerInvalidYear, "g"))).toHaveLength(1);
  });

  it("says the questions are loading, and offers a retry when they could not be loaded", () => {
    expect(render({ isLoading: true })).toContain(REGISTRATION_TEXT_VI.questionsLoading);

    const failed = render({ isError: true });
    expect(failed).toContain(REGISTRATION_TEXT_VI.questionsLoadFailed);
    expect(failed).toContain(REGISTRATION_TEXT_VI.retry);
  });

  it("gives free text no placeholder, since a generic one helps nobody", () => {
    const html = render({
      questions: [question({ publicId: "t", questionType: "TEXT" }), question({ publicId: "l", questionType: "LONG_TEXT" })],
    });

    expect(html).not.toContain("placeholder=");
  });

  it("lays short answers out two to a row and gives long text the full width", () => {
    const html = render({
      questions: [question({ publicId: "year" }), question({ publicId: "long", questionType: "LONG_TEXT" })],
    });

    expect(html).toContain("sm:grid-cols-2");
    expect(html.match(/sm:col-span-2/g)).toHaveLength(1);
    expect(html.indexOf("sm:col-span-2")).toBeGreaterThan(html.indexOf("question-year"));
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { useApplicationQuestionsCopy } from "../../../../features/commercialization/applicationQuestionsCopy";
import {
  OPTIONS_MAX,
  type OptionDraft,
  type QuestionErrorKey,
} from "../../../../features/commercialization/applicationQuestionForm";
import { ApplicationQuestionOptionsEditor } from "../../../../features/commercialization/components/_ApplicationQuestionOptionsEditor";

const Editor = ({ options, error }: { options: OptionDraft[]; error?: QuestionErrorKey }) => {
  const text = useApplicationQuestionsCopy();
  return <ApplicationQuestionOptionsEditor text={text} options={options} error={error} onChange={vi.fn()} />;
};

const render = (options: OptionDraft[], error?: QuestionErrorKey): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <Editor options={options} error={error} />
    </LocaleProvider>,
  );

/** Every button whose label (text or aria-label) is the given one. */
const buttonsWith = (html: string, label: string): string[] =>
  (html.match(/<button[^>]*>[\s\S]*?<\/button>/g) ?? []).filter((button) => button.includes(label));

const isDisabled = (button: string): boolean => /\sdisabled(=""|\s|>)/.test(button.split(">")[0] + ">");

const option = (labelVi: string, labelEn: string, value: string | null = null): OptionDraft => ({ value, labelVi, labelEn });

describe("ApplicationQuestionOptionsEditor", () => {
  it("shows a label box in each language for every option", () => {
    const html = render([option("Nhỏ", "Small", "small"), option("Lớn", "Large", "large")]);

    expect(html.match(/<li/g)).toHaveLength(2);
    expect(html).toContain('value="Nhỏ"');
    expect(html).toContain('value="Large"');
    expect(html.match(/Nhãn \(tiếng Việt\)/g)).toHaveLength(2);
  });

  it("offers to move and remove each option, with the first not movable up and the last not down", () => {
    const html = render([option("A", "A"), option("B", "B")]);

    expect(buttonsWith(html, "Xóa lựa chọn này")).toHaveLength(2);
    expect(buttonsWith(html, "Chuyển lựa chọn này lên").map(isDisabled)).toEqual([true, false]);
    expect(buttonsWith(html, "Chuyển lựa chọn này xuống").map(isDisabled)).toEqual([false, true]);
  });

  it("stops offering new options at the limit", () => {
    const full = Array.from({ length: OPTIONS_MAX }, (_, index) => option(`V${index}`, `E${index}`));

    expect(buttonsWith(render(full), "Thêm lựa chọn").map(isDisabled)).toEqual([true]);
    expect(buttonsWith(render([option("A", "A")]), "Thêm lựa chọn").map(isDisabled)).toEqual([false]);
  });

  it("shows what is wrong with the options", () => {
    expect(render([option("A", "A")], "OPTIONS_COUNT")).toContain("Cần từ 2 đến 10 lựa chọn.");
    expect(render([option("A", "")], "OPTION_LABEL_REQUIRED")).toContain("Mỗi lựa chọn cần nhãn ở cả hai ngôn ngữ.");
  });
});

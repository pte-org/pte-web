import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { ApplicationQuestion } from "@pte/api-client";
import { useApplicationQuestionsCopy } from "../../../../features/commercialization/applicationQuestionsCopy";
import { ApplicationQuestionRow } from "../../../../features/commercialization/components/_ApplicationQuestionRow";

const question = (overrides: Partial<ApplicationQuestion>): ApplicationQuestion => ({
  publicId: "q-1",
  promptVi: "Tổ chức thành lập năm nào?",
  promptEn: "What year was it founded?",
  questionType: "YEAR",
  minValue: null,
  maxValue: null,
  required: true,
  active: true,
  sortOrder: 1,
  options: [],
  ...overrides,
});

const Row = ({ value, busy = false }: { value: ApplicationQuestion; busy?: boolean }) => {
  const text = useApplicationQuestionsCopy();
  return (
    <ul>
      <ApplicationQuestionRow
        text={text}
        question={value}
        isFirst
        isLast={false}
        isBusy={busy}
        position={2}
        isDropTarget={false}
        onDragStart={vi.fn()}
        onDragOver={vi.fn()}
        onDrop={vi.fn()}
        onDragEnd={vi.fn()}
        onToggleActive={vi.fn()}
        onEdit={vi.fn()}
        onMove={vi.fn()}
        onDelete={vi.fn()}
      />
    </ul>
  );
};

const render = (value: ApplicationQuestion, busy = false): string =>
  renderToStaticMarkup(
    <LocaleProvider>
      <Row value={value} busy={busy} />
    </LocaleProvider>,
  );

describe("ApplicationQuestionRow", () => {
  it("shows the question in the interface language with the other language below it", () => {
    const html = render(question({}));

    expect(html.indexOf("Tổ chức thành lập năm nào?")).toBeGreaterThan(-1);
    expect(html.indexOf("What year was it founded?")).toBeGreaterThan(html.indexOf("Tổ chức thành lập năm nào?"));
  });

  it("shows the kind of answer and whether it is required", () => {
    expect(render(question({ questionType: "URL", required: false }))).toMatch(/Đường dẫn[\s\S]*Không bắt buộc/);
    expect(render(question({ questionType: "NUMBER", required: true }))).toMatch(/Số[\s\S]*Bắt buộc/);
  });

  it("names a single-choice question by its kind", () => {
    expect(render(question({ questionType: "SINGLE_CHOICE", options: [{ value: "a", labelVi: "A", labelEn: "A" }] }))).toContain(
      "Chọn một",
    );
  });

  it("shows a switch that reflects whether the question is on the form", () => {
    expect(render(question({ active: true }))).toContain('aria-checked="true"');
    expect(render(question({ active: false }))).toContain('aria-checked="false"');
    expect(render(question({ active: false }))).toContain("Đang ẩn");
  });

  it("locks the switch while another change is being saved", () => {
    expect(render(question({}), true)).toMatch(/role="switch"[^>]*disabled=""/);
    expect(render(question({}), false)).not.toMatch(/role="switch"[^>]*disabled=""/);
  });

  it("numbers the question by its place on the form and gives it a handle to drag", () => {
    const html = render(question({}));
    expect(html).toContain(">02<");
    expect(html).toContain('draggable="true"');
  });

  it("does not repeat that a question is shown, only that it is hidden", () => {
    expect(render(question({ active: true }))).not.toContain("Đang hiện trên form");
    expect(render(question({ active: true }))).not.toContain("Đang ẩn");
  });

  it("tags the second language so it is not mistaken for a note", () => {
    expect(render(question({}))).toMatch(/>EN<\/span>What year was it founded\?/);
  });
});

import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { QuestionGenerationLiveCheck, QuestionGenerationLiveItem } from "@pte/api-client";
import { ASSEMBLY_TEXT } from "../../../../features/questiongeneration/assemblyConstants";
import { LiveStepDetail } from "../../../../features/questiongeneration/components/_LiveStepDetail";

const check = (step: string, details: { key: string; text: string }[]): QuestionGenerationLiveCheck =>
  ({ index: 0, step, status: "PASSED", facts: {}, details: details.map((d) => ({ ...d, unit: "TEXT", count: null })) }) as
    unknown as QuestionGenerationLiveCheck;

const promptStep = (checks: QuestionGenerationLiveCheck[], locale: "vi" | "en" = "vi") =>
  renderToStaticMarkup(
    <LiveStepDetail
      step={{ id: "prompt", status: "done", round: 1, flagged: false }}
      live={{ checks } as unknown as QuestionGenerationLiveItem}
      review={{ verdict: null, checks: [], fixSuggestion: null }}
      locale={locale}
      text={ASSEMBLY_TEXT[locale]}
      placedLabels={[]}
      saved={null}
      imageMedia
    />,
  );

describe("the prompt step when the topic asked for names no subject", () => {
  it("says the topic had no clear meaning and which topic the AI chose", () => {
    const html = promptStep([
      check("PROMPT", [{ key: "topicHint", text: "aaegawgegewag" }]),
      check("JSON", [{ key: "topicUnclear", text: "Pottery" }]),
    ]);

    expect(html).toContain("Chủ đề &#x27;aaegawgegewag&#x27; không rõ nghĩa, AI đã chọn: Pottery");
  });

  it("says it from the prompt check, before the writer has written anything", () => {
    const html = promptStep([
      check("PROMPT", [{ key: "topicHint", text: "hihi" }, { key: "topicRelated", text: "Laughter and comedy" }]),
    ]);

    expect(html).toContain("Chủ đề &#x27;hihi&#x27; được hiểu là: Laughter and comedy");
    // Said once: the bare topic is not listed as a row of its own as well.
    expect(html.split("Chủ đề AI hiểu là").length - 1).toBe(1);
    expect(html.indexOf("Chủ đề yêu cầu")).toBeLessThan(html.indexOf("Chủ đề AI hiểu là"));
  });

  it("says what a topic with no clear subject was taken to mean", () => {
    const html = promptStep([
      check("PROMPT", [{ key: "topicHint", text: "hihi" }]),
      check("JSON", [{ key: "topicRelated", text: "A Light-hearted Comedy Workshop" }]),
    ]);

    expect(html).toContain("Chủ đề AI hiểu là");
    expect(html).toContain("Chủ đề &#x27;hihi&#x27; được hiểu là: A Light-hearted Comedy Workshop");
  });

  it("says nothing more when the writer followed the topic", () => {
    const html = promptStep([check("PROMPT", [{ key: "topicHint", text: "haha" }]), check("JSON", [])]);

    expect(html).not.toContain("không rõ nghĩa");
  });
});

describe("the prompt step lists what an editor wrote", () => {
  it("shows the opening of the task prompt, even when it is all the editor left", () => {
    const html = promptStep([check("PROMPT", [{ key: "intro", text: "hihi" }])]);

    expect(html).toContain("Mở đầu prompt");
    expect(html).toContain("hihi");
  });

  it("shows the opening of the reviewer prompt above the criteria on the review step", () => {
    const html = renderToStaticMarkup(
      <LiveStepDetail
        step={{ id: "review", status: "active", round: 1, flagged: false }}
        live={{ checks: [check("REVIEW_PROMPT", [{ key: "intro", text: "hihi" }])] } as unknown as QuestionGenerationLiveItem}
        review={{ verdict: null, checks: [], fixSuggestion: null }}
        locale="vi"
        text={ASSEMBLY_TEXT.vi}
        placedLabels={[]}
        saved={null}
        imageMedia
      />,
    );

    expect(html).toContain("Mở đầu prompt");
    expect(html).toContain("hihi");
  });
});

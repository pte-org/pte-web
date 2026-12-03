import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { PromptDocumentEditor } from "../../../../features/aiadmin/components/_PromptDocumentEditor";
import { SectionFold } from "../../../../features/aiadmin/components/_SectionFold";
import { PROMPT_EDIT_COPY } from "../../../../features/aiadmin/promptEditConstants";
import { parseLevelSection, scoringPromptTaskType } from "../../../../features/aiadmin/promptLevels";
import type { PromptDocumentDraft } from "../../../../features/aiadmin/promptText";

const INTRO = "Score each trait below as one whole number on its own scale.";
const LEVELS = [
  INTRO,
  "Content\n- 0: Off topic.\n- 2: Fully on topic.\n- 1: Partly on topic.",
  "Grammar\n- 0: Many errors.\n- 2: Correct.",
].join("\n\n");

describe("parseLevelSection", () => {
  it("keeps the instructions apart and groups each trait's levels under its name, highest level first", () => {
    const section = parseLevelSection(LEVELS);
    expect(section?.paragraphs).toEqual([INTRO]);
    expect(section?.groups).toEqual([
      { label: "Content", levels: [
        { level: 2, text: "Fully on topic." }, { level: 1, text: "Partly on topic." }, { level: 0, text: "Off topic." }] },
      { label: "Grammar", levels: [{ level: 2, text: "Correct." }, { level: 0, text: "Many errors." }] },
    ]);
  });

  it("gives up on text that is not level lines, so it is shown as it is", () => {
    expect(parseLevelSection("- 1: a level with no trait")).toBeNull();
    expect(parseLevelSection("Content\n- not a level")).toBeNull();
    expect(parseLevelSection("Only a paragraph")).toBeNull();
    expect(parseLevelSection("")).toBeNull();
  });
});

describe("scoringPromptTaskType", () => {
  it("takes the task type out of a scoring prompt key", () => {
    expect(scoringPromptTaskType("WRITE_ESSAY")).toBe("WRITE_ESSAY");
    expect(scoringPromptTaskType("PRACTICE_FEEDBACK_READ_ALOUD")).toBe("READ_ALOUD");
  });
});

describe("a scoring prompt's level descriptions", () => {
  const draft = (text: string): PromptDocumentDraft => ({
    title: "WRITE_ESSAY",
    intro: "",
    sections: [{ id: "levels", title: "Scoring criteria", text, fields: null }],
  });
  const render = (text: string, rubricHref?: string): string => renderToStaticMarkup(
    <LocaleProvider>
      <PromptDocumentEditor draft={draft(text)} copy={PROMPT_EDIT_COPY.vi} readOnly lockedIds={["levels"]}
        rubricHref={rubricHref} onChange={() => undefined} />
    </LocaleProvider>,
  );

  it("are laid out per trait and level after their instructions, with a link to the scoring rubric page", () => {
    const html = render("Content\n- 1: Partly on topic.\n- 0: Off topic.", "/admin/scoring-rubric/WRITE_ESSAY");
    expect(html).toContain("Mức 1");
    expect(html).toContain("Partly on topic.");
    expect(html).toContain('href="/admin/scoring-rubric/WRITE_ESSAY"');
    expect(html).not.toContain('aria-label="Scoring criteria"');
  });

  it("start folded when long, like the other long sections", () => {
    const html = render(LEVELS, "/admin/scoring-rubric/WRITE_ESSAY");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Fully on topic.");
  });

  it("stay plain text outside a scoring prompt", () => {
    expect(render(LEVELS)).toContain('aria-label="Scoring criteria"');
  });
});

describe("SectionFold", () => {
  it("makes the whole header of a long section a place to click", () => {
    const html = renderToStaticMarkup(
      <SectionFold long label="Scoring criteria" header={<h3>Scoring criteria</h3>}><p>body</p></SectionFold>,
    );
    expect(html).toContain("cursor-pointer");
    expect(html).not.toContain("body");
  });
});

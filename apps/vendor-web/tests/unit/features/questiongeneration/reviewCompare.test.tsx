import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ASSEMBLY_TEXT } from "../../../../features/questiongeneration/assemblyConstants";
import { ReviewCompare, type ReviewColumn } from "../../../../features/questiongeneration/components/_ReviewCompare";

const text = ASSEMBLY_TEXT.en;
const check = (key: string, ok: boolean | null, note: string) => ({ key, ok, note, estimated: null, applicable: true });
const column = (round: number, checks: ReturnType<typeof check>[], fixSuggestion: string | null = null): ReviewColumn => ({
  round,
  review: { verdict: null, checks, fixSuggestion },
  checks: [],
});

/** The page's text with tags turned into separators, so cells read in order. */
const textOf = (html: string): string => html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

describe("the review that sent a draft back beside the new one", () => {
  const past = column(1, [check("clarity", false, "unclear"), check("safety", true, "fine")], "Say it plainly.");

  it("puts each criterion on one row: its name, then what each review said", () => {
    const html = renderToStaticMarkup(
      <ReviewCompare past={past} current={column(2, [check("clarity", true, "clear now")])} locale="en" text={text} />,
    );
    expect(html).toContain("grid-cols-[minmax(8rem,14rem)_1fr_1fr]");
    expect(textOf(html)).toContain("|Clear wording|✕ unclear|✓ clear now|");
  });

  it("leaves the cell of a criterion the new review has not answered yet empty", () => {
    const html = renderToStaticMarkup(
      <ReviewCompare past={past} current={column(2, [check("clarity", null, "")])} locale="en" text={text} />,
    );

    expect(textOf(html)).toContain("|Safe content|✓ fine|—|");
  });

  it("shows only the earlier review until the new round reaches its own", () => {
    const html = renderToStaticMarkup(<ReviewCompare past={past} current={null} locale="en" text={text} />);

    expect(html).toContain("grid-cols-[minmax(8rem,14rem)_1fr]");
    expect(html).not.toContain(text.currentReview.replace("{n}", text.round.replace("{n}", "2")));
    expect(html).toContain("Say it plainly.");
  });
});

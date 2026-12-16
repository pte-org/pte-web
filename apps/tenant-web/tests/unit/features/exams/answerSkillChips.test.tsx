import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AnswerSkillChips } from "../../../../features/exams/components/_AnswerSkillChips";

vi.mock("@pte/ui", () => ({ useLocale: () => ({ t: (_key: string, fallback: string) => fallback }) }));

describe("skills an answer counts towards", () => {
  it("names every skill the answer counts towards", () => {
    const html = renderToStaticMarkup(<AnswerSkillChips skills={["WRITING", "READING"]} />);

    expect(html).toContain("Writing");
    expect(html).toContain("Reading");
    expect(html).not.toContain("Speaking");
  });

  it("shows a dash for an answer that counts towards no skill", () => {
    expect(renderToStaticMarkup(<AnswerSkillChips skills={[]} />)).toContain("—");
    expect(renderToStaticMarkup(<AnswerSkillChips />)).toContain("—");
  });
});

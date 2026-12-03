import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SCORE_GUIDE_PDF_PATH,
  formatScoreGuidePages,
  scoreGuideHref,
  scoreGuidePages,
} from "../../../../features/scoringrubric/scoreGuide";

describe("scoreGuide", () => {
  it("ships the PDF in vendor-web's public folder", () => {
    expect(existsSync(resolve(__dirname, "../../../../public", `.${SCORE_GUIDE_PDF_PATH}`))).toBe(true);
  });

  it("finds a task type's pages whatever the case of its code", () => {
    expect(scoreGuidePages("WRITE_ESSAY")).toEqual({ from: 34, to: 39 });
    expect(scoreGuidePages("write_from_dictation")).toEqual({ from: 44, to: 44 });
    expect(scoreGuidePages("PERSONAL_INTRODUCTION")).toBeNull();
  });

  it("opens the PDF at a page, or whole", () => {
    expect(scoreGuideHref(34)).toBe(`${SCORE_GUIDE_PDF_PATH}#page=34`);
    expect(scoreGuideHref()).toBe(SCORE_GUIDE_PDF_PATH);
  });

  it("labels a single page or a range", () => {
    expect(formatScoreGuidePages({ from: 24, to: 24 })).toBe("24");
    expect(formatScoreGuidePages({ from: 15, to: 16 })).toBe("15–16");
  });
});

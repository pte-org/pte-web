import { describe, expect, it } from "vitest";
import { bulkResultMessage } from "../../../../features/examstudio/bulkResultMessage";

const TEXT = { done: "{done} moved.", skipped: "{skipped} kept.", remaining: "{remaining} left." };

describe("bulkResultMessage", () => {
  it("says only what moved when every question went", () => {
    expect(bulkResultMessage({ done: 200, skipped: [], remaining: 0 }, TEXT)).toBe("200 moved.");
  });

  it("adds the questions that stayed and the ones left past the cap", () => {
    const skipped = [{ publicId: "a", reason: "own" }, { publicId: "b", reason: "CEFR" }];
    expect(bulkResultMessage({ done: 998, skipped, remaining: 40 }, TEXT)).toBe("998 moved. 2 kept. 40 left.");
  });
});

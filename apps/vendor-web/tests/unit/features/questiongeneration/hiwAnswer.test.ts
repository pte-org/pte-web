import { describe, expect, it } from "vitest";
import { hiwAnswer } from "../../../../features/questiongeneration/utils/hiwAnswer";

describe("hiwAnswer", () => {
  it("lists each changed word with the word the speaker said, case aside", () => {
    expect(hiwAnswer("Researchers studying coastal wetlands", "researchers measuring mountain wetlands")).toBe(
      "measuring → studying\nmountain → coastal",
    );
  });

  it("compares only the words typed so far and gives nothing before the shown text starts", () => {
    expect(hiwAnswer("one two three", "one too")).toBe("too → two");
    expect(hiwAnswer("one two three", "")).toBe("");
  });
});

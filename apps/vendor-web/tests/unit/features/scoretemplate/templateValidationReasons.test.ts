import { describe, expect, it } from "vitest";
import { describeTemplateValidation, taskTypeLabel } from "../../../../features/scoretemplate/templateValidationReasons";

describe("template validation reasons", () => {
  it("names the missing task types, the retired one and the parts without a time, in Vietnamese", () => {
    const message =
      "Missing required task types: [REPEAT_SENTENCE]; Template contains an unknown or inactive task type: REPEAT_SENTENCE; "
      + "Set the time of the whole part before activating; it has questions but no time: reading, listening";

    const text = describeTemplateValidation(message, "vi");

    expect(text).toContain("Thiếu dạng bài bắt buộc: Repeat Sentence.");
    expect(text).toContain("Dạng bài đã ngừng sử dụng hoặc không còn hợp lệ: Repeat Sentence.");
    expect(text).toContain("Chưa đặt thời lượng cho phần: Đọc, Nghe.");
  });

  it("names each weight column that does not total 100, and a question shortage", () => {
    const message =
      "Skill weight column must total exactly 100 for SPEAKING (current total: 80); "
      + "Not enough approved questions are available for task type: WRITE_ESSAY (required 2, available 0)";

    expect(describeTemplateValidation(message, "en")).toBe(
      "The Speaking weight column must total exactly 100 (now 80). Not enough approved questions for: Write Essay (needs 2, has 0).",
    );
  });

  it("returns nothing for an unknown reason, so the caller keeps its fallback", () => {
    expect(describeTemplateValidation("Something new went wrong", "vi")).toBeNull();
    expect(describeTemplateValidation(undefined, "vi")).toBeNull();
  });

  it("labels task type keys readably", () => {
    expect(taskTypeLabel("FILL_IN_THE_BLANKS_TYPE_IN")).toBe("Fill In The Blanks Type In");
  });
});

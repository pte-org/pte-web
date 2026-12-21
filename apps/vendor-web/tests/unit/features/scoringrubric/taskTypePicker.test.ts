import { describe, expect, it } from "vitest";
import type { RubricParametersDocument } from "@pte/api-client";
import { editedTaskTypes, skillOf } from "../../../../features/scoringrubric/taskTypePicker";
import { rubric } from "./fixtures";

const params = (weights: Record<string, number>): RubricParametersDocument => ({
  azureBandMappingVersion: 1,
  taskTypes: Object.fromEntries(Object.entries(weights).map(([taskType, weight]) =>
    [taskType, { traitWeights: { CONTENT: weight }, traitScales: {}, formBands: null, gateEnabled: {} }])),
});

describe("skillOf", () => {
  it("files a task type under its first skill, and an unknown one under none", () => {
    const rubrics = [rubric("SUMMARIZE_WRITTEN_TEXT", ["WRITING", "READING"])];
    expect(skillOf(rubrics, "SUMMARIZE_WRITTEN_TEXT")).toBe("WRITING");
    expect(skillOf(rubrics, "MISSING")).toBe("");
  });

  it("files a task type under its exam part even though the API lists its skills alphabetically", () => {
    const rubrics = [
      rubric("REPEAT_SENTENCE", ["LISTENING", "SPEAKING"]),
      rubric("SUMMARIZE_WRITTEN_TEXT", ["READING", "WRITING"]),
      rubric("CUSTOM_TASK", ["LISTENING", "WRITING"]),
    ];
    const sections: Record<string, string> = { REPEAT_SENTENCE: "SPEAKING", SUMMARIZE_WRITTEN_TEXT: "WRITING" };
    const sectionOf = (taskType: string): string | undefined => sections[taskType];
    expect(skillOf(rubrics, "REPEAT_SENTENCE", sectionOf)).toBe("SPEAKING");
    expect(skillOf(rubrics, "SUMMARIZE_WRITTEN_TEXT", sectionOf)).toBe("WRITING");
    // Not in the question-type catalogue: its first scored skill.
    expect(skillOf(rubrics, "CUSTOM_TASK", sectionOf)).toBe("LISTENING");
  });
});

describe("editedTaskTypes", () => {
  it("lists only the task types whose numbers differ from the active version", () => {
    expect([...editedTaskTypes(params({ READ_ALOUD: 1, WRITE_ESSAY: 3 }), params({ READ_ALOUD: 1, WRITE_ESSAY: 2 }))])
      .toEqual(["WRITE_ESSAY"]);
  });

  it("marks nothing until the active version has loaded", () => {
    expect(editedTaskTypes(params({ READ_ALOUD: 1 }), null).size).toBe(0);
  });
});

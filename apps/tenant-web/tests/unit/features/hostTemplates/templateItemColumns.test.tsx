import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ScoreTemplateItemRequest } from "@pte/api-client";
import { buildTemplateColumns } from "@/features/hostTemplates/components/templateItemColumns";

const ITEM: ScoreTemplateItemRequest = {
  taskTypeKey: "READ_ALOUD",
  section: "SPEAKING",
  sequence: 1,
  minCount: 6,
  maxCount: 7,
  prepSeconds: 35,
  responseSeconds: 35,
  speakingWeight: 14,
  writingWeight: 0,
  readingWeight: 0,
  listeningWeight: 0,
};

const options = (editable: boolean, view: "STRUCTURE" | "WEIGHTS") => ({
  view,
  showSection: false,
  editable,
  headers: { task: "Task", skill: "Skill", count: "Count", pool: "Pool", prep: "Prep", response: "Response", partTimed: "Part time" },
  skillLabels: { SPEAKING: "Speaking", WRITING: "Writing", READING: "Reading", LISTENING: "Listening" },
  sectionLabel: (section: string) => section,
  poolCopy: { ok: "ok", short: "short" },
  timeUnits: { second: "sec", minute: "min" },
  weightLockedText: "locked",
  isWeightLocked: () => false,
  onWeightChange: vi.fn(),
  countLabels: { minCount: "min", maxCount: "max" },
  countInvalidText: "invalid",
  onCountChange: vi.fn(),
  onTimeChange: vi.fn(),
  removeLabel: "Remove",
  onRemove: vi.fn(),
});

const html = (node: ReactNode): string => renderToStaticMarkup(<>{node}</>);

describe("buildTemplateColumns", () => {
  it("gives a locked template the skill as a column right after the task type", () => {
    const keys = buildTemplateColumns(options(false, "STRUCTURE")).map((column) => column.key);
    expect(keys).toEqual(["task", "skill", "count", "prepSeconds", "responseSeconds"]);
  });

  it("leaves a draft without a skill column, as before", () => {
    const keys = buildTemplateColumns(options(true, "STRUCTURE")).map((column) => column.key);
    expect(keys).toEqual(["task", "count", "prepSeconds", "responseSeconds"]);
  });

  it("names the task type and shows its code under the name on a locked template only", () => {
    const [locked] = buildTemplateColumns(options(false, "STRUCTURE"));
    expect(html(locked.cell(ITEM))).toContain("Read Aloud");
    expect(html(locked.cell(ITEM))).toContain("READ_ALOUD</span>");
    const [draft] = buildTemplateColumns(options(true, "STRUCTURE"));
    expect(html(draft.cell(ITEM))).not.toContain("READ_ALOUD</span>");
  });

  it("shows weights as plain numbers, with a dash for zero, on a locked template", () => {
    const columns = buildTemplateColumns(options(false, "WEIGHTS"));
    const byKey = Object.fromEntries(columns.map((column) => [column.key, column]));
    expect(html(byKey.SPEAKING.cell(ITEM))).toBe("14");
    expect(html(byKey.WRITING.cell(ITEM))).toContain("—");
    expect(html(byKey.SPEAKING.cell(ITEM))).not.toContain("<input");
  });

  it("keeps the weight inputs on a draft", () => {
    const columns = buildTemplateColumns(options(true, "WEIGHTS"));
    expect(html(columns[1].cell(ITEM))).toContain("<input");
  });
});

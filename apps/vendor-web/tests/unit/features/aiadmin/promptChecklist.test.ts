import { describe, expect, it } from "vitest";
import type { PromptChecklistRow, PromptContent } from "@pte/api-client";
import {
  checklistIsComplete,
  checklistRowProblem,
  fromChecklistDraft,
  newChecklistRow,
  toChecklistDraft,
} from "../../../../features/aiadmin/promptChecklist";
import { draftChanged, draftIsComplete, toDraft } from "../../../../features/aiadmin/promptText";

const ROWS: PromptChecklistRow[] = [
  { rowId: "row-1", name: "Clarity", question: "Is it clear?", builtIn: true },
  { rowId: "row-2", name: "Ocean topic", question: "Is it about the ocean?", builtIn: false },
];
const CONTENT: PromptContent = {
  title: "Reviewer",
  intro: [{ type: "TEXT", label: "", text: "Be strict.", items: [], levels: [], sentToAi: true }],
  sections: [],
};

describe("reviewer criteria rows", () => {
  it("keep their row id through editing and send name and question trimmed", () => {
    const draft = toChecklistDraft(ROWS);
    const edited = [{ ...draft[1]!, name: "  Sea topic " }, newChecklistRow(draft)];

    expect(fromChecklistDraft(edited)).toEqual([
      { rowId: "row-2", name: "Sea topic", question: "Is it about the ocean?", builtIn: false },
      { rowId: null, name: "", question: "", builtIn: false },
    ]);
  });

  it("refuse a name with brackets or a colon, and a missing question", () => {
    const row = toChecklistDraft(ROWS)[1]!;
    expect(checklistRowProblem({ ...row, name: "Ocean (sea)" })).toBe("name");
    expect(checklistRowProblem({ ...row, name: "Ocean: sea" })).toBe("name");
    expect(checklistRowProblem({ ...row, question: "  " })).toBe("question");
    expect(checklistRowProblem(row)).toBeNull();
    expect(checklistIsComplete([row, newChecklistRow([row])])).toBe(false);
  });

  it("are part of the prompt draft, so an edited criterion marks the prompt unsaved", () => {
    const saved = toDraft(CONTENT, ROWS);
    const edited = { ...saved, checklist: saved.checklist!.map((row) => ({ ...row, question: "Changed?" })) };

    expect(saved.checklist).toHaveLength(2);
    expect(draftChanged(saved, edited)).toBe(true);
    expect(draftIsComplete(edited)).toBe(true);
    expect(toDraft(CONTENT).checklist).toBeUndefined();
  });
});

describe("checklist as text", () => {
  const stored = [
    { uid: "row-a", rowId: "row-a", name: "CEFR fit", question: "Right level?", builtIn: true },
    { uid: "row-b", rowId: "row-b", name: "Clarity", question: "Clear?", builtIn: true },
  ];

  it("keeps a criterion whose name stays, drops a removed one and adds a new one", async () => {
    const { checklistFromText, checklistToText } = await import("../../../../features/aiadmin/promptChecklist");
    expect(checklistToText(stored)).toBe("- CEFR fit: Right level?\n- Clarity: Clear?");

    const rows = checklistFromText("- Clarity: Is the wording clear?\n\n- Ocean topic: About sea life?", stored);

    expect(rows.map((row) => [row.rowId, row.name, row.question])).toEqual([
      ["row-b", "Clarity", "Is the wording clear?"],
      [null, "Ocean topic", "About sea life?"],
    ]);
    expect(checklistFromText("   \n", stored)).toEqual([]);
  });
});

import type { PromptChecklistRow } from "@pte/api-client";

/** One reviewer criterion being edited; `uid` only keeps the row in place on screen. */
export interface ChecklistRowDraft {
  uid: string;
  rowId: string | null;
  name: string;
  question: string;
  builtIn: boolean;
}

/** Characters the server refuses in a criterion name: brackets and colons would break the stored line. */
const FORBIDDEN_IN_NAME = /[():]/;
export const CHECKLIST_LIMITS = { maxRows: 20, maxName: 80, maxQuestion: 500 } as const;

export const toChecklistDraft = (rows: readonly PromptChecklistRow[]): ChecklistRowDraft[] =>
  rows.map((row, index) => ({ ...row, uid: row.rowId ?? `row-new-${index}` }));

export const fromChecklistDraft = (rows: readonly ChecklistRowDraft[]): PromptChecklistRow[] =>
  rows.map(({ rowId, name, question, builtIn }) => ({ rowId, name: name.trim(), question: question.trim(), builtIn }));

/** A blank criterion; the server gives it its key when the proposal is saved. */
export function newChecklistRow(existing: readonly ChecklistRowDraft[]): ChecklistRowDraft {
  const taken = new Set(existing.map((row) => row.uid));
  let index = existing.length;
  while (taken.has(`row-new-${index}`)) index += 1;
  return { uid: `row-new-${index}`, rowId: null, name: "", question: "", builtIn: false };
}

/** Why a criterion cannot be saved yet, or null when it can. */
export function checklistRowProblem(row: ChecklistRowDraft): "name" | "question" | null {
  const name = row.name.trim();
  if (name === "" || name.length > CHECKLIST_LIMITS.maxName || FORBIDDEN_IN_NAME.test(name)) return "name";
  const question = row.question.trim();
  if (question === "" || question.length > CHECKLIST_LIMITS.maxQuestion) return "question";
  return null;
}

export const checklistIsComplete = (rows: readonly ChecklistRowDraft[] | undefined): boolean =>
  !rows || (rows.length <= CHECKLIST_LIMITS.maxRows && rows.every((row) => checklistRowProblem(row) === null));

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

/** The criteria as the editor's text: one "- Name: question" line each. */
export const checklistToText = (rows: readonly ChecklistRowDraft[]): string =>
  rows.map((row) => `- ${row.name}: ${row.question}`).join("\n");

/**
 * The criteria an editor typed, one per line as "Name: question" (a line without a colon is both). A line keeps the
 * criterion of the same name it had, so the reviewer goes on answering it under the same key; a new name is a new one.
 */
export function checklistFromText(text: string, previous: readonly ChecklistRowDraft[]): ChecklistRowDraft[] {
  const byName = new Map(previous.map((row) => [row.name.trim().toLowerCase(), row]));
  const rows: ChecklistRowDraft[] = [];
  text.split("\n").forEach((raw) => {
    const line = raw.replace(BULLET, "").trim();
    if (line === "") return;
    const colon = line.indexOf(":");
    const name = (colon > 0 ? line.slice(0, colon) : line).trim();
    const question = (colon > 0 ? line.slice(colon + 1) : line).trim() || name;
    const known = byName.get(name.toLowerCase());
    byName.delete(name.toLowerCase());
    rows.push(
      known
        ? { ...known, name, question }
        : { ...newChecklistRow([...previous, ...rows]), name, question },
    );
  });
  return rows;
}

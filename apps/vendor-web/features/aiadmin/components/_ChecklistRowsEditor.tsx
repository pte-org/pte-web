"use client";

import { useState, type ReactElement } from "react";
import { Badge } from "@pte/ui";
import type { PromptEditCopy } from "../promptEditConstants";
import {
  CHECKLIST_LIMITS,
  checklistFromText,
  checklistRowProblem,
  checklistToText,
  type ChecklistRowDraft,
} from "../promptChecklist";
import { AutoGrowTextarea } from "./_AutoGrowTextarea";

interface ChecklistRowsEditorProps {
  rows: ChecklistRowDraft[];
  copy: PromptEditCopy;
  readOnly: boolean;
  onChange: (rows: ChecklistRowDraft[]) => void;
}

const MIN_ROWS = 6;

/**
 * The reviewer's criteria as one text box, a "Name: question" line each. The key the reviewer replies with is made
 * by the server and never shown; a line keeps its criterion while its name stays. An empty box means no review.
 */
export const ChecklistRowsEditor = ({ rows, copy, readOnly, onChange }: ChecklistRowsEditorProps): ReactElement => {
  const [text, setText] = useState(() => checklistToText(rows));
  const [shown, setShown] = useState(rows);
  // Rows replaced from outside (a restore or a save) are written into the box again.
  if (rows !== shown) {
    setShown(rows);
    setText(checklistToText(rows));
  }
  const change = (value: string): void => {
    const next = checklistFromText(value, rows);
    setText(value);
    setShown(next);
    onChange(next);
  };
  const problemAt = rows.findIndex((row) => checklistRowProblem(row) !== null);
  const problem = problemAt >= 0 ? checklistRowProblem(rows[problemAt]) : null;
  return (
    <section className="space-y-3 rounded-xl border border-[var(--shell-border)] p-4">
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{copy.CHECKLIST_TITLE}</h3>
        <Badge variant="info">{copy.USAGE_REVIEW}</Badge>
      </header>
      <p className="text-xs text-[var(--ink-secondary)]">{copy.CHECKLIST_HELP}</p>
      <AutoGrowTextarea aria-label={copy.CHECKLIST_TITLE} placeholder={copy.CHECKLIST_PLACEHOLDER} minRows={MIN_ROWS}
        value={text} disabled={readOnly} onChange={(event) => change(event.target.value)} />
      {rows.length === 0 && <p className="text-xs text-[var(--ink-secondary)]">{copy.CHECKLIST_EMPTY}</p>}
      {rows.length > CHECKLIST_LIMITS.maxRows && (
        <p className="text-xs text-[var(--blush-action)]">{copy.CHECKLIST_TOO_MANY}</p>
      )}
      {problem && (
        <p className="text-xs text-[var(--blush-action)]">
          {copy.CHECKLIST_LINE} {problemAt + 1}:{" "}
          {problem === "name" ? copy.CRITERION_NAME_PROBLEM : copy.CRITERION_QUESTION_PROBLEM}
        </p>
      )}
    </section>
  );
};

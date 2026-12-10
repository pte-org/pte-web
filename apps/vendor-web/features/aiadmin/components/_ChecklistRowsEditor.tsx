"use client";

import type { ReactElement } from "react";
import { Badge, Button, Input } from "@pte/ui";
import type { PromptEditCopy } from "../promptEditConstants";
import {
  CHECKLIST_LIMITS,
  checklistRowProblem,
  newChecklistRow,
  type ChecklistRowDraft,
} from "../promptChecklist";
import { AutoGrowTextarea } from "./_AutoGrowTextarea";

interface ChecklistRowsEditorProps {
  rows: ChecklistRowDraft[];
  copy: PromptEditCopy;
  readOnly: boolean;
  onChange: (rows: ChecklistRowDraft[]) => void;
}

/**
 * The reviewer's criteria as a form: a name and the question the reviewer answers. The key the reviewer replies with
 * is made by the server from the name and never shown; a built-in criterion can be reworded but not removed.
 */
export const ChecklistRowsEditor = ({ rows, copy, readOnly, onChange }: ChecklistRowsEditorProps): ReactElement => {
  const update = (index: number, next: ChecklistRowDraft): void =>
    onChange(rows.map((row, at) => (at === index ? next : row)));
  return (
    <section className="space-y-3 rounded-xl border border-[var(--shell-border)] p-4">
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{copy.CHECKLIST_TITLE}</h3>
        <Badge variant="info">{copy.USAGE_REVIEW}</Badge>
      </header>
      <p className="text-xs text-[var(--ink-secondary)]">{copy.CHECKLIST_HELP}</p>
      <ol className="space-y-3">
        {rows.map((row, index) => {
          const problem = row.name || row.question ? checklistRowProblem(row) : null;
          return (
            <li key={row.uid} className="space-y-2 rounded-lg bg-[var(--surface-subtle)] p-3">
              <div className="flex items-center gap-2">
                <Input aria-label={copy.CRITERION_NAME} placeholder={copy.CRITERION_NAME} className="flex-1 font-medium"
                  value={row.name} maxLength={CHECKLIST_LIMITS.maxName} disabled={readOnly}
                  onChange={(event) => update(index, { ...row, name: event.target.value })} />
                {row.builtIn ? (
                  <Badge>{copy.CRITERION_BUILT_IN}</Badge>
                ) : !readOnly && (
                  <Button variant="danger" appearance="ghost" size="sm" iconOnly aria-label={copy.REMOVE_CRITERION}
                    onClick={() => onChange(rows.filter((_, at) => at !== index))}>✕</Button>
                )}
              </div>
              <AutoGrowTextarea aria-label={copy.CRITERION_QUESTION} placeholder={copy.CRITERION_QUESTION}
                value={row.question} maxLength={CHECKLIST_LIMITS.maxQuestion} disabled={readOnly}
                onChange={(event) => update(index, { ...row, question: event.target.value })} />
              {problem && (
                <p className="text-xs text-[var(--blush-action)]">
                  {problem === "name" ? copy.CRITERION_NAME_PROBLEM : copy.CRITERION_QUESTION_PROBLEM}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {!readOnly && rows.length < CHECKLIST_LIMITS.maxRows && (
        <Button variant="secondary" size="sm" onClick={() => onChange([...rows, newChecklistRow(rows)])}>
          + {copy.ADD_CRITERION}
        </Button>
      )}
    </section>
  );
};

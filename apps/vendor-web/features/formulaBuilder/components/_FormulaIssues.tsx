"use client";

import type { ReactElement } from "react";
import type { FormulaKit } from "../kit";
import type { DropProblem } from "../types";

/** The part of a server check the builder reads. */
export interface BuilderCheck {
  /** The check itself could not be fetched. */
  failed: boolean;
  result: { errors: readonly { code: string }[] } | undefined;
  /** Blocks the server reported as wrong. */
  invalid: ReadonlySet<string>;
}

interface IssueSources {
  check: BuilderCheck;
  refusal: DropProblem | null;
  /** An untouched canvas is not reported as wrong; it says what to do instead. */
  empty: boolean;
}

/** What is wrong with the formula itself; a preview that could not be fetched is not one of these. */
export const formulaErrorCodes = ({ check, refusal, empty }: IssueSources): string[] => [
  ...(refusal ? [refusal] : []),
  ...(empty ? [] : (check.result?.errors.map((error) => error.code) ?? [])),
];

/** Field-style error text right under the canvas where the blocks are. */
export const FormulaIssues = ({ kit, ...sources }: IssueSources & { kit: FormulaKit }): ReactElement => {
  const issues = [
    ...new Set(formulaErrorCodes(sources).map((code) => kit.errorLabel(code))),
    ...(sources.check.failed ? [kit.messages.previewFailed] : []),
  ];

  return (
    <div aria-live="polite" className="space-y-1 text-[12.5px] font-medium text-[var(--blush-action)]">
      {issues.map((issue) => <p key={issue}>{issue}</p>)}
    </div>
  );
};

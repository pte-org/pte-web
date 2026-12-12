"use client";

import type { ReactElement } from "react";
import type { FormulaCheck } from "../hooks/useFormulaCheck";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import type { DropProblem } from "../types";

interface FormulaIssuesProps {
  check: FormulaCheck;
  refusal: DropProblem | null;
  /** An untouched canvas is not reported as wrong; it says what to do instead. */
  empty: boolean;
}

/** What is wrong with the formula itself; a preview that could not be fetched is not one of these. */
export const formulaErrorCodes = ({ check, refusal, empty }: FormulaIssuesProps): string[] => [
  ...(refusal ? [refusal] : []),
  ...(empty ? [] : (check.result?.errors.map((error) => error.code) ?? [])),
];

/** Field-style error text right under the canvas where the blocks are. */
export const FormulaIssues = (props: FormulaIssuesProps): ReactElement => {
  const { messages: M, label } = useSkillFormulaText();
  const issues = [
    ...new Set(formulaErrorCodes(props).map((code) => label(code))),
    ...(props.check.failed ? [M.previewFailed] : []),
  ];

  return (
    <div aria-live="polite" className="space-y-1 text-[12.5px] font-medium text-[var(--blush-action)]">
      {issues.map((issue) => <p key={issue}>{issue}</p>)}
    </div>
  );
};

"use client";

import type { ReactElement } from "react";
import type { AboutPteCopy } from "../constants/aboutPteCopy.en";
import { useActiveFormula } from "../hooks/useFormulaScores";
import { readableExpression } from "../utils/scoringEngine";

/** The skill score formula the platform is using right now; nothing while it is unknown. */
export const ActiveFormulaNote = ({ copy }: { copy: AboutPteCopy }): ReactElement | null => {
  const formula = useActiveFormula();
  if (!formula) return null;
  return (
    <p className="mt-4 rounded-lg bg-[var(--action-tint)] px-4 py-3 text-sm text-[var(--ink-primary)]">
      <span className="font-semibold">{copy.flow.activeFormula}</span>{" "}
      <code className="break-words font-mono text-xs">{readableExpression(formula.expression)}</code>
      {` · ${copy.flow.roundings[formula.rounding]}`}
    </p>
  );
};

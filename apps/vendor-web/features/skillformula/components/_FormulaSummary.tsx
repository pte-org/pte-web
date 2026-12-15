"use client";

import type { ReactElement } from "react";
import type { FormulaBlock, ScoreRounding } from "@pte/api-client";
import { readableExpression, scaleText } from "../display";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { FormulaFraction } from "../../formulaBuilder/components/_FormulaFraction";

interface FormulaSummaryProps {
  /** Left out where the page header already says it. */
  name?: string;
  blocks: readonly FormulaBlock[];
  expression: string;
  rounding: ScoreRounding;
  scaleMin: number | null;
  scaleMax: number | null;
}

/** A saved formula as a reader sees it: drawn, on one line, with its rounding and scale. */
export const FormulaSummary = ({
  name, blocks, expression, rounding, scaleMin, scaleMax,
}: FormulaSummaryProps): ReactElement => {
  const text = useSkillFormulaText();
  const { messages: M, label } = text;
  const rows = [
    ...(name ? [{ name: M.name, value: <span className="break-words">{name}</span> }] : []),
    { name: M.expression, value: <code className="break-words font-mono text-xs">{readableExpression(expression)}</code> },
    { name: M.rounding, value: label(`rounding${rounding}`) },
    { name: M.scale, value: scaleText(scaleMin, scaleMax, text) },
  ];

  return (
    <div className="space-y-3">
      <FormulaFraction blocks={blocks} fallback={M.previewIncomplete} />
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
        {rows.map((row) => (
          <div key={row.name} className="contents">
            <dt className="text-[var(--ink-secondary)]">{row.name}</dt>
            <dd className="text-[var(--ink-primary)]">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

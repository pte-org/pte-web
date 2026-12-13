"use client";

import type { ReactElement } from "react";
import type { ScoreSimulationResponse } from "@pte/api-client";
import { readableExpression } from "../../skillformula/display";
import { useSkillFormulaText } from "../../skillformula/hooks/useSkillFormulaText";
import type { SkillSimulatorText } from "../constants";

/** The formula these scores came from, with its rounding and the scale it has for this template. */
export const FormulaUsedLine = ({ result, text: T }: { result: ScoreSimulationResponse; text: SkillSimulatorText }): ReactElement => {
  const { label } = useSkillFormulaText();
  const scaled = [result.overall, ...result.skills].find((skill) => skill?.scaleMin != null);
  const values: Record<string, string> = {
    expression: readableExpression(result.formulaExpression),
    rounding: label(`rounding${result.formulaRounding}`),
    min: String(scaled?.scaleMin ?? "—"),
    max: String(scaled?.scaleMax ?? "—"),
  };

  return (
    <p className="break-words font-mono text-xs text-[var(--ink-secondary)]">
      {T.formulaLine.replace(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder)}
    </p>
  );
};

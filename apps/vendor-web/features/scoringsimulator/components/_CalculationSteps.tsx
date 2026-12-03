"use client";

import type { ReactElement, ReactNode } from "react";
import { Alert, useLocale } from "@pte/ui";
import type { RubricSimulationResponse, TaskTypeRubricResponse } from "@pte/api-client";
import type { SimulatorText } from "../types";

interface CalculationStepsProps {
  result: RubricSimulationResponse;
  rubric: TaskTypeRubricResponse;
  traitLabel: (key: string) => string;
  text: SimulatorText;
}

/** Contributions can be fractions (5 × 3 ÷ 4 = 3.75); two decimals are enough to follow the sums. */
const STEP_DECIMALS = 2;
/** The unrounded percentage shows enough decimals to see which way it rounds. */
const PERCENT_DECIMALS = 4;

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));

interface StepProps {
  title: string;
  children: ReactNode;
}

const Step = ({ title, children }: StepProps): ReactElement => (
  <li className="space-y-1.5 rounded-lg border border-[var(--shell-border)] px-4 py-3">
    <p className="text-sm font-semibold text-[var(--ink-primary)]">{title}</p>
    <div className="space-y-1 font-mono text-sm tabular-nums text-[var(--ink-secondary)]">{children}</div>
  </li>
);

/**
 * The item score worked out one operation at a time, with the server's own numbers: each trait's contribution
 * (weight × achieved ÷ maximum), the two sums, the percentage and the rounding. Every figure comes from the server
 * (nothing is worked out here). When a gate zeroes the item the server stops after the contributions, and so does this.
 */
export const CalculationSteps = ({ result, rubric, traitLabel, text: T }: CalculationStepsProps): ReactElement => {
  const { locale } = useLocale();
  const number = (value: number, decimals = STEP_DECIMALS): string =>
    value.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: decimals });
  const { contributions, rawPercent, itemScore, gateTriggeredBy } = result.scoreTrace;
  const shown = (value: number | null | undefined): string => (typeof value === "number" ? number(value) : T.noValue);
  const totalContribution = shown(result.totalContribution);
  const totalWeight = shown(result.totalWeight);
  const weightOf = (key: string, effectiveWeight: number, max: number): string => {
    const trait = rubric.traits.find((entry) => entry.key === key);
    return trait?.perWord ? fill(T.stepPerWordWeight, { weight: number(trait.weight), words: max, effective: number(effectiveWeight) })
      : number(effectiveWeight);
  };

  return (
    <ol className="space-y-3">
      <Step title={T.stepContribution}>
        {contributions.map((row) => (
          <p key={row.key}>
            <span className="font-sans font-medium text-[var(--ink-primary)]">{traitLabel(row.key)}:</span>{" "}
            {weightOf(row.key, row.effectiveWeight, row.max)} × {row.achieved} ÷ {row.max} = {shown(row.weightedContribution)}
          </p>
        ))}
      </Step>
      {gateTriggeredBy ? (
        <Alert tone="warning">{fill(T.stepGate, { trait: traitLabel(gateTriggeredBy) })}</Alert>
      ) : (
        <>
          <Step title={T.stepSumContribution}>
            <p>{contributions.map((row) => shown(row.weightedContribution)).join(" + ")} = {totalContribution}</p>
          </Step>
          <Step title={T.stepSumWeight}>
            <p>{contributions.map((row) => number(row.effectiveWeight)).join(" + ")} = {totalWeight}</p>
          </Step>
          <Step title={T.stepPercent}>
            <p>{totalContribution} ÷ {totalWeight} × 100 = {number(rawPercent, PERCENT_DECIMALS)}</p>
          </Step>
          <Step title={T.stepRound}>
            <p>{number(rawPercent, PERCENT_DECIMALS)} → {itemScore}</p>
          </Step>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">{fill(T.stepResult, { score: itemScore })}</p>
        </>
      )}
    </ol>
  );
};

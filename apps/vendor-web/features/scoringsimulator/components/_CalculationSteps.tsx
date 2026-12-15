"use client";

import type { ReactElement, ReactNode } from "react";
import { Alert, useLocale } from "@pte/ui";
import { writeItemFormula, type FormulaBlock, type RubricSimulationResponse, type ScoreRounding } from "@pte/api-client";
import type { SimulatorText } from "../types";

interface CalculationStepsProps {
  result: RubricSimulationResponse;
  traitLabel: (key: string) => string;
  text: SimulatorText;
}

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
 * The item score worked out one operation at a time, with the server's own numbers: each trait's points, then the two
 * sums and the percentage of the default formula, or the points put into the task type's own formula, and the
 * rounding. When a gate zeroes the item the server stops after the points, and so does this.
 */
export const CalculationSteps = ({ result, traitLabel, text: T }: CalculationStepsProps): ReactElement => {
  const { locale } = useLocale();
  const number = (value: number, decimals: number): string =>
    value.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: decimals });
  const { contributions, rawPercent, itemScore, gateTriggeredBy, formula, rounding } = result.scoreTrace;
  const shown = (value: number | null | undefined): string => (typeof value === "number" ? String(value) : T.noValue);
  const totalAchieved = shown(result.totalAchieved);
  const totalMax = shown(result.totalMax);
  const raw = number(rawPercent, PERCENT_DECIMALS);
  const mode: ScoreRounding = rounding ?? "HALF_UP";
  const substituted = (blocks: readonly FormulaBlock[]): string =>
    writeItemFormula(blocks, (name) => {
      const [kind, key] = name.split(":");
      const row = contributions.find((entry) => entry.key === key);
      return shown(kind === "score" ? row?.achieved : row?.max);
    });

  return (
    <ol className="space-y-3">
      <Step title={T.stepTraits}>
        {contributions.map((row) => (
          <p key={row.key}>
            <span className="font-sans font-medium text-[var(--ink-primary)]">{traitLabel(row.key)}:</span>{" "}
            {row.achieved} / {row.max}
          </p>
        ))}
      </Step>
      {gateTriggeredBy ? (
        <Alert tone="warning">{fill(T.stepGate, { trait: traitLabel(gateTriggeredBy) })}</Alert>
      ) : (
        <>
          {formula ? (
            <Step title={T.stepFormula}>
              <p>{substituted(formula)} = {raw}</p>
            </Step>
          ) : (
            <>
              <Step title={T.stepSumAchieved}>
                <p>{contributions.map((row) => row.achieved).join(" + ")} = {totalAchieved}</p>
              </Step>
              <Step title={T.stepSumMax}>
                <p>{contributions.map((row) => row.max).join(" + ")} = {totalMax}</p>
              </Step>
              <Step title={T.stepPercent}>
                <p>{totalAchieved} ÷ {totalMax} × 100 = {raw}</p>
              </Step>
            </>
          )}
          <Step title={fill(T.stepRound, { n: formula ? 3 : 5, rule: T[`round${mode}`] })}>
            <p>{raw} → {itemScore}</p>
            {(rawPercent < 0 || rawPercent > 100) && <p>{fill(T.stepHeld, { score: itemScore })}</p>}
          </Step>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">{fill(T.stepResult, { score: itemScore })}</p>
        </>
      )}
    </ol>
  );
};

"use client";

import type { ReactElement, ReactNode } from "react";
import { Alert, useLocale } from "@pte/ui";
import type { FormulaSum, SkillExplanationResponse } from "@pte/api-client";
import { readableExpression } from "../../skillformula/display";
import type { SkillSimulatorText } from "../constants";
import { filledBody, filledFormula } from "../skillSteps";

interface SkillCalculationStepsProps {
  skill: SkillExplanationResponse;
  skillName: string;
  /** The formula the server used, as text. */
  expression: string;
  roundingName: string;
  taskTypeName: (code: string) => string;
  text: SkillSimulatorText;
}

const STEP_DECIMALS = 2;
const RAW_DECIMALS = 4;
const OVERALL = "OVERALL";

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));

const Step = ({ title, children }: { title: string; children: ReactNode }): ReactElement => (
  <li className="space-y-1.5 rounded-lg border border-[var(--shell-border)] px-4 py-3">
    <p className="text-sm font-semibold text-[var(--ink-primary)]">{title}</p>
    <div className="space-y-1 font-mono text-sm tabular-nums text-[var(--ink-secondary)]">{children}</div>
  </li>
);

const Line = ({ name, children }: { name: string; children: ReactNode }): ReactElement => (
  <p>
    <span className="font-sans font-medium text-[var(--ink-primary)]">{name}:</span>{" "}{children}
  </p>
);

/**
 * One skill's (or Overall's) score worked out with the server's chain: each Σ of the formula task type by task type,
 * the totals put into the formula, then the rounding. Overall is the mean of the four skills. Nothing is computed here.
 */
export const SkillCalculationSteps = ({
  skill, skillName, expression, roundingName, taskTypeName, text: T,
}: SkillCalculationStepsProps): ReactElement => {
  const { locale } = useLocale();
  const number = (value: number | null | undefined, decimals = STEP_DECIMALS): string =>
    value === null || value === undefined ? "—"
      : value.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: decimals });
  const nameOf = (code: string): string => (T as Record<string, string>)[code] ?? code;
  const sums: readonly FormulaSum[] = skill.sums ?? [];
  const excluded = skill.terms.filter((term) => term.excluded);
  const skipped = excluded.map((term) => (
    <Line key={term.taskType} name={taskTypeName(term.taskType)}>
      <span className="font-sans italic">{T.stepExcluded}</span>
    </Line>
  ));
  const isOverall = skill.skill === OVERALL;
  const inputs = Object.entries(skill.inputs ?? {});
  const failure = isOverall ? T.stepOverallInsufficient
    : excluded.length === skill.terms.length ? T.stepInsufficient : T.stepUndefined;
  const nextStep = isOverall ? 2 : sums.length + 1;

  return (
    <ol className="space-y-3">
      {sums.map((sum, index) => (
        <Step key={`${index}:${sum.expression}`}
          title={fill(T.stepSum, { n: index + 1, sum: `Σ(${readableExpression(sum.expression)})` })}>
          {sum.values.map((term) => (
            <Line key={term.taskType} name={taskTypeName(term.taskType)}>
              {filledBody(sum.expression, number(term.weight), number(term.average))} = {number(term.value)}
            </Line>
          ))}
          {index === 0 && skipped}
          <p className="font-semibold text-[var(--ink-primary)]">{fill(T.stepSumTotal, { total: number(sum.total) })}</p>
        </Step>
      ))}
      {sums.length === 0 && skipped.length > 0 && <li className="space-y-1 text-sm text-[var(--ink-secondary)]">{skipped}</li>}
      {!skill.sufficientData ? (
        <Alert tone="info">{failure}</Alert>
      ) : (
        <>
          {isOverall ? (
            <Step title={T.stepMean}>
              {inputs.map(([code, value]) => <Line key={code} name={nameOf(code)}>{number(value, RAW_DECIMALS)}</Line>)}
              <p>({inputs.map(([, value]) => number(value, RAW_DECIMALS)).join(" + ")}) ÷ {inputs.length} = {number(skill.scaledScore, RAW_DECIMALS)}</p>
            </Step>
          ) : (
            <Step title={fill(T.stepSubstitute, { n: nextStep })}>
              <p>{filledFormula(expression, sums, (total) => number(total))} = {number(skill.scaledScore, RAW_DECIMALS)}</p>
            </Step>
          )}
          <Step title={fill(T.stepRound, { n: isOverall ? nextStep : nextStep + 1, rounding: roundingName })}>
            <p>{number(skill.scaledScore, RAW_DECIMALS)} → {skill.score}</p>
          </Step>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            {fill(T.stepResult, { skill: skillName, score: skill.score ?? "—" })}
          </p>
        </>
      )}
    </ol>
  );
};

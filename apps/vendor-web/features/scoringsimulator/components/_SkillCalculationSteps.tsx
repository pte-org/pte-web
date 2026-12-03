"use client";

import type { ReactElement, ReactNode } from "react";
import { Alert, useLocale } from "@pte/ui";
import type { SkillExplanationResponse } from "@pte/api-client";
import type { SkillSimulatorText } from "../constants";

interface SkillCalculationStepsProps {
  skill: SkillExplanationResponse;
  skillName: string;
  taskTypeName: (code: string) => string;
  text: SkillSimulatorText;
}

const STEP_DECIMALS = 2;
const RATIO_DECIMALS = 4;

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));

const Step = ({ title, children }: { title: string; children: ReactNode }): ReactElement => (
  <li className="space-y-1.5 rounded-lg border border-[var(--shell-border)] px-4 py-3">
    <p className="text-sm font-semibold text-[var(--ink-primary)]">{title}</p>
    <div className="space-y-1 font-mono text-sm tabular-nums text-[var(--ink-secondary)]">{children}</div>
  </li>
);

/**
 * One skill's (or Overall's) 10-90 score worked out one operation at a time with the server's chain: each task
 * type's share, the two sums, the ratio, the 10 + 80 × ratio scale and the rounding. Nothing is computed here.
 */
export const SkillCalculationSteps = ({ skill, skillName, taskTypeName, text: T }: SkillCalculationStepsProps): ReactElement => {
  const { locale } = useLocale();
  const number = (value: number | null, decimals = STEP_DECIMALS): string =>
    value === null ? "—" : value.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: decimals });
  const included = skill.terms.filter((term) => !term.excluded);

  return (
    <ol className="space-y-3">
      <Step title={T.stepTerms}>
        {skill.terms.map((term) => (
          <p key={term.taskType}>
            <span className="font-sans font-medium text-[var(--ink-primary)]">{taskTypeName(term.taskType)}:</span>{" "}
            {term.excluded
              ? <span className="font-sans italic">{T.stepExcluded}</span>
              : `${number(term.weight)} × ${number(term.average)} ÷ 100 = ${number(term.contribution)}`}
          </p>
        ))}
      </Step>
      {!skill.sufficientData ? (
        <Alert tone="info">{T.stepInsufficient}</Alert>
      ) : (
        <>
          <Step title={T.stepSum}>
            <p>{included.map((term) => number(term.contribution)).join(" + ")} = {number(skill.weightedSum)}</p>
          </Step>
          <Step title={T.stepWeight}>
            <p>{included.map((term) => number(term.weight)).join(" + ")} = {number(skill.totalWeight)}</p>
          </Step>
          <Step title={T.stepRatio}>
            <p>{number(skill.weightedSum)} ÷ {number(skill.totalWeight)} = {number(skill.ratio, RATIO_DECIMALS)}</p>
          </Step>
          <Step title={T.stepScale}>
            <p>10 + 80 × {number(skill.ratio, RATIO_DECIMALS)} = {number(skill.scaledScore, RATIO_DECIMALS)}</p>
          </Step>
          <Step title={T.stepRound}>
            <p>{number(skill.scaledScore, RATIO_DECIMALS)} → {skill.score}</p>
          </Step>
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            {fill(T.stepResult, { skill: skillName, score: skill.score ?? "—" })}
          </p>
        </>
      )}
    </ol>
  );
};

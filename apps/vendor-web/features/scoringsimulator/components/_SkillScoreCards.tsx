"use client";

import { useState, type ReactElement } from "react";
import { Alert, Button, Chip, Modal } from "@pte/ui";
import type { ScoreSimulationResponse, SkillExplanationResponse } from "@pte/api-client";
import { useSkillFormulaText } from "../../skillformula/hooks/useSkillFormulaText";
import { sectionTone } from "../../../lib/chipTones";
import type { SkillSimulatorText } from "../constants";
import { SkillCalculationSteps } from "./_SkillCalculationSteps";

interface SkillScoreCardsProps {
  result: ScoreSimulationResponse;
  taskTypeName: (code: string) => string;
  text: SkillSimulatorText;
}

/** The simulated score of each skill and Overall, each opening its own step-by-step calculation. */
export const SkillScoreCards = ({ result, taskTypeName, text: T }: SkillScoreCardsProps): ReactElement => {
  const [open, setOpen] = useState<SkillExplanationResponse | null>(null);
  // Skill codes from the API (SPEAKING … OVERALL) are keys of the copy; an unknown one is shown as it is.
  const nameOf = (skill: string): string => (T as Record<string, string>)[skill] ?? skill;
  const formulaText = useSkillFormulaText();
  const cards = result.overall ? [result.overall, ...result.skills] : result.skills;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((skill) => (
          <div key={skill.skill} className={`rounded-xl border p-4 ${skill === result.overall
            ? "border-blue-200/80 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-950/30 sm:col-span-2"
            : "border-[var(--shell-border)] bg-[var(--surface-card)]"}`}>
            <div className="flex items-center justify-between gap-2">
              {skill === result.overall
                ? <span className="text-sm font-semibold text-[var(--ink-primary)]">{nameOf(skill.skill)}</span>
                : <Chip tone={sectionTone(skill.skill)} size="sm">{nameOf(skill.skill)}</Chip>}
              <Button variant="ghost" size="sm" onClick={() => setOpen(skill)}>{T.details}</Button>
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
              {skill.score === null ? <span className="text-sm font-medium text-[var(--ink-muted)]">{T.insufficient}</span>
                : <>{skill.score}{skill.scaleMax != null && <span className="text-sm font-medium text-[var(--ink-muted)]"> / {skill.scaleMax}</span>}</>}
            </p>
          </div>
        ))}
      </div>
      {!result.overall && <Alert tone="info">{T.noOverall}</Alert>}
      <Modal open={open !== null} title={open ? `${T.details} · ${nameOf(open.skill)}` : T.details} size="xl"
        closeOnBackdropClick onClose={() => setOpen(null)}
        footer={<Button variant="ghost" onClick={() => setOpen(null)}>{T.close}</Button>}>
        {open && (
          <SkillCalculationSteps skill={open} skillName={nameOf(open.skill)} expression={result.formulaExpression}
            roundingName={formulaText.label(`rounding${result.formulaRounding}`)} taskTypeName={taskTypeName} text={T} />
        )}
      </Modal>
    </div>
  );
};

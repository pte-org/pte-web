"use client";

import { Fragment, type ReactElement } from "react";
import { writeItemFormula } from "@pte/api-client";
import { FormulaFraction } from "../../formulaBuilder/components/_FormulaFraction";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { variablesInWords } from "../itemFormula";
import { blockTraitName, variableWording } from "../itemFormulaKit";
import { traitDisplayName } from "../rubricView";
import type { TaskTypeRubricResponse } from "../types";
import { RUBRIC_EDIT_TEXT } from "../versionConstants";
import { ObjectiveRuleCard } from "./_ObjectiveRuleCard";
import { traitTone } from "@pte/ui";

interface RubricOverviewTabProps {
  rubric: TaskTypeRubricResponse;
}

/**
 * How the item score is put together in the version being viewed: one chip per trait with its scale, the formula,
 * the rounding and the gate. The chips are joined by "+" only for the default formula, which adds them all up.
 */
export const RubricOverviewTab = ({ rubric }: RubricOverviewTabProps): ReactElement => {
  const { locale, messages: M, format } = useScoringRubricText();

  if (rubric.objectiveRule) return <ObjectiveRuleCard rule={rubric.objectiveRule} />;

  const nameOf = (key: string): string => {
    const trait = rubric.traits.find((candidate) => candidate.key === key);
    return trait ? traitDisplayName(trait, locale) : key;
  };
  const enabledGates = rubric.gates.filter((gate) => gate.enabled).map((gate) => nameOf(gate.traitKey));
  const formula = rubric.itemFormula ?? null;
  const words = variableWording(
    new Map(rubric.traits.map((trait) => [trait.key, blockTraitName(traitDisplayName(trait, locale))])),
    RUBRIC_EDIT_TEXT[locale === "vi" ? "vi" : "en"],
  );
  const variableText = (name: string): string => variablesInWords(name, words);

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
          {M.formulaTitle}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {rubric.traits.map((trait, index) => (
            <Fragment key={trait.key}>
              {index > 0 && !formula && <span className="text-lg text-[var(--ink-muted)]">+</span>}
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${traitTone(index).soft}`}
              >
                <span className={`h-2 w-2 rounded-full ${traitTone(index).dot}`} aria-hidden="true" />
                {traitDisplayName(trait, locale)}
                <span className="font-mono text-xs opacity-80">
                  {format("formulaScale", { max: trait.perWord ? M.perWordSymbol : String(trait.maxScore) })}
                </span>
              </span>
            </Fragment>
          ))}
        </div>
        {formula ? (
          <FormulaFraction blocks={formula} variableText={variableText} fallback={writeItemFormula(formula, variableText)} />
        ) : (
          <p className="font-mono text-sm text-[var(--ink-primary)]">{M.formulaExpression}</p>
        )}
        <p className="text-sm text-[var(--ink-secondary)]">
          {format("roundingLine", { rule: M[`roundingRule${rubric.itemRounding ?? "HALF_UP"}`] })}
        </p>
      </section>

      {enabledGates.length > 0 ? (
        <div className="rounded-xl border border-amber-300/60 bg-amber-500/10 p-4">
          <div>
            <p className="text-sm font-semibold text-[var(--ink-primary)]">{M.gatesTitle}</p>
            <p className="text-sm text-[var(--ink-secondary)]">
              {format("gateBanner", { traits: enabledGates.join(", ") })}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--ink-muted)]">{M.gatesEmpty}</p>
      )}
    </div>
  );
};

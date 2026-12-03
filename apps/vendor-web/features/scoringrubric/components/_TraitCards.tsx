"use client";

import type { ReactElement } from "react";
import { Badge, SelectableCard } from "@pte/ui";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { hasLevelDetail, traitDisplayName } from "../rubricView";
import type { TaskTypeRubricResponse } from "../types";
import { FormBandTable } from "./_FormBandTable";
import { TraitIcon } from "./_TraitIcon";

interface TraitCardsProps {
  rubric: TaskTypeRubricResponse;
  /** The trait whose level descriptions are shown under the cards. */
  selectedKey: string | undefined;
  onSelect: (traitKey: string) => void;
}

/**
 * One card per trait: scale, scorer and weight, then the Form bands when the task has them. A card with level
 * descriptions can be picked to show them below the cards.
 */
export const TraitCards = ({ rubric, selectedKey, onSelect }: TraitCardsProps): ReactElement => {
  const { locale, messages: M, format, codeLabel } = useScoringRubricText();
  const gateKeys = new Set(rubric.gates.filter((gate) => gate.enabled).map((gate) => gate.traitKey));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rubric.traits.map((trait, index) => {
          const selectable = hasLevelDetail(trait);
          return (
            <SelectableCard
              key={trait.key}
              toneIndex={index}
              icon={<TraitIcon traitKey={trait.key} />}
              title={traitDisplayName(trait, locale)}
              subtitle={trait.key}
              badges={gateKeys.has(trait.key) ? <Badge variant="warning">{M.gateBadge}</Badge> : undefined}
              selected={selectable ? trait.key === selectedKey : undefined}
              onSelect={selectable ? () => onSelect(trait.key) : undefined}
            >
              <p className="text-3xl font-semibold text-[var(--ink-primary)]">
                {format("formulaScale", { max: trait.perWord ? M.perWordSymbol : String(trait.maxScore) })}
              </p>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--ink-secondary)]">{M.traitSource}</dt>
                  <dd className="text-right text-[var(--ink-primary)]">{codeLabel("source", trait.source)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--ink-secondary)]">{M.traitWeight}</dt>
                  <dd className="font-mono text-[var(--ink-primary)]">
                    {format(trait.perWord ? "formulaWeightPerWord" : "formulaWeight", { weight: trait.weight })}
                  </dd>
                </div>
              </dl>
              {trait.perWord && <p className="text-xs text-[var(--ink-muted)]">{M.perWordMax}</p>}
            </SelectableCard>
          );
        })}
      </div>
      {rubric.formBands && <FormBandTable bands={rubric.formBands} />}
    </div>
  );
};

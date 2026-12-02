"use client";
import type { ReactElement, ReactNode } from "react";
import { Badge, Button, useLocale } from "@pte/ui";
import type { RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import { matchesPearson, resetToPearson } from "../traitWeights";
import type { RubricEditText } from "../versionTypes";
import { TraitEditCard } from "./_TraitEditCard";

interface TraitWeightEditorProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  /** The task-type picker, shown in the card's title bar since it decides which task's traits the card lists. */
  taskSelector?: ReactNode;
  /** The trait whose levels are open beside the cards. */
  selectedKey: string | undefined;
  onSelect: (traitKey: string) => void;
  onChange: (value: RubricTaskParameters) => void;
}

/**
 * The traits of one task type laid out as on the detail screen: one card per trait with its top level, weight and
 * gate editable in place; the levels of the card picked open beside them. Only what the Score
 * Guide states is shown next to the draft; nothing (shares, totals) is worked out here.
 */
export const TraitWeightEditor = ({ rubric, value, disabled, text: T, taskSelector, selectedKey, onSelect, onChange }: TraitWeightEditorProps): ReactElement => {
  const { locale } = useLocale();
  const nameOf = (trait: (typeof rubric.traits)[number]): string => (locale === "vi" ? trait.displayNameVi : trait.displayNameEn);
  return <section className="rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] shadow-card">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--shell-border)] px-5 py-3">
      <h2 className="text-base font-semibold text-[var(--ink-primary)]">{T.criteria}</h2>
      {taskSelector}
    </div>
    <div className="space-y-5 p-5">
      <div className="grid gap-4 xl:grid-cols-2">{rubric.traits.map((trait, index) =>
        <TraitEditCard key={`${rubric.taskType}-${trait.key}`} trait={trait} name={nameOf(trait)} index={index} value={value}
          gated={rubric.gates.some((gate) => gate.traitKey === trait.key)} selected={trait.key === selectedKey}
          disabled={disabled} text={T} onSelect={() => onSelect(trait.key)}
          onChange={(changed) => { onSelect(trait.key); onChange(changed); }} />)}
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--shell-border)] px-5 py-3">
      {matchesPearson(rubric, value)
        ? <Badge variant="success">{T.matchesPearson}</Badge>
        : <Button type="button" size="sm" variant="secondary" disabled={disabled} onClick={() => onChange(resetToPearson(rubric, value))}>{T.resetPearson}</Button>}
    </div>
  </section>;
};

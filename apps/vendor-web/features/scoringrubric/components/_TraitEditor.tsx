"use client";
import type { ReactElement } from "react";
import { useLocale } from "@pte/ui";
import type { RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import { FORM_TRAIT_KEY } from "../versionConstants";
import { withFormBands } from "../levelEditing";
import type { RubricEditText } from "../versionTypes";
import { TraitEditCard } from "./_TraitEditCard";
import { FormBandEditor } from "./_FormBandEditor";

interface TraitEditorProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  /** The trait whose levels are open beside the cards. */
  selectedKey: string | undefined;
  onSelect: (traitKey: string) => void;
  onChange: (value: RubricTaskParameters) => void;
}

/**
 * The traits of one task type laid out as on the detail screen: one card per trait with its top level and gate
 * editable in place; the levels of the card picked open beside them.
 */
export const TraitEditor = ({ rubric, value, disabled, text: T, selectedKey, onSelect, onChange }: TraitEditorProps): ReactElement => {
  const { locale } = useLocale();
  const nameOf = (trait: (typeof rubric.traits)[number]): string => (locale === "vi" ? trait.displayNameVi : trait.displayNameEn);
  return <section className="rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] shadow-card">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--shell-border)] px-5 py-3">
      <h2 className="text-base font-semibold text-[var(--ink-primary)]">{T.criteria}</h2>
    </div>
    <div className="space-y-5 p-5">
      <div className="grid gap-4 xl:grid-cols-2">{rubric.traits.map((trait, index) =>
        <TraitEditCard key={`${rubric.taskType}-${trait.key}`} trait={trait} name={nameOf(trait)} index={index} value={value}
          gated={rubric.gates.some((gate) => gate.traitKey === trait.key)}
          topFromBands={trait.key === FORM_TRAIT_KEY && Boolean(value.formBands)} selected={trait.key === selectedKey}
          disabled={disabled} text={T} onSelect={() => onSelect(trait.key)}
          onChange={(changed) => { onSelect(trait.key); onChange(changed); }}>
          {trait.key === FORM_TRAIT_KEY && value.formBands && <FormBandEditor bands={value.formBands}
            disabled={disabled} text={T} onChange={(formBands) => { onSelect(trait.key); onChange(withFormBands(trait, value, formBands)); }} />}
        </TraitEditCard>)}
      </div>
    </div>
  </section>;
};

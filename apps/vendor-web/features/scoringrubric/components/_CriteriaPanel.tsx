"use client";
import type { ReactElement, ReactNode } from "react";
import { useLocale } from "@pte/ui";
import type { RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import type { RubricEditText } from "../versionTypes";
import { TraitEditor } from "./_TraitEditor";
import { LevelTextEditor } from "./_LevelTextEditor";
import { FormBandEditor } from "./_FormBandEditor";

interface CriteriaPanelProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  taskSelector: ReactNode;
  /** The trait picked for its levels; the first one with levels when nothing is picked. */
  traitKey: string | undefined;
  onSelectTrait: (traitKey: string) => void;
  onChange: (value: RubricTaskParameters) => void;
}

/** The traits and Form bands of one task type, with the levels of the picked trait beside them. */
export const CriteriaPanel = ({ rubric, value, disabled, text: T, taskSelector, traitKey, onSelectTrait, onChange }: CriteriaPanelProps): ReactElement => {
  const { locale } = useLocale();
  const withLevels = rubric.traits.filter((trait) => trait.levels.length > 0 || (trait.pearsonLevels?.length ?? 0) > 0);
  const trait = withLevels.find((entry) => entry.key === traitKey) ?? withLevels[0];
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div className="space-y-5">
      <TraitEditor rubric={rubric} value={value} disabled={disabled} text={T} selectedKey={trait?.key} onSelect={onSelectTrait}
        taskSelector={taskSelector} onChange={onChange} />
      {value.formBands && <FormBandEditor bands={value.formBands} maxBand={rubric.traits.find((entry) => entry.key === "FORM")?.maxScore ?? 0}
        disabled={disabled} text={T} onChange={(formBands) => onChange({ ...value, formBands })} />}
    </div>
    <div className="space-y-5 lg:sticky lg:top-4">
      {trait && <LevelTextEditor key={`${rubric.taskType}-${trait.key}`} trait={trait}
        traitName={locale === "vi" ? trait.displayNameVi : trait.displayNameEn} value={value} disabled={disabled}
        text={T} onChange={onChange} />}
    </div>
  </div>;
};

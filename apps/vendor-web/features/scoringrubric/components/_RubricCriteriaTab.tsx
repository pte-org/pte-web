"use client";

import { useState, type ReactElement } from "react";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { hasLevelDetail } from "../rubricView";
import type { TaskTypeRubricResponse } from "../types";
import { TraitCards } from "./_TraitCards";
import { TraitLevels } from "./_TraitLevels";

interface RubricCriteriaTabProps {
  rubric: TaskTypeRubricResponse;
}

/** The traits and, under them, the level descriptions of the card picked (the first one to start with). */
export const RubricCriteriaTab = ({ rubric }: RubricCriteriaTabProps): ReactElement => {
  const { messages: M } = useScoringRubricText();
  const detailed = rubric.traits.filter(hasLevelDetail);
  const [selectedKey, setSelectedKey] = useState<string | undefined>(detailed[0]?.key);
  const selected = detailed.find((trait) => trait.key === selectedKey) ?? detailed[0];

  return (
    <div className="space-y-6">
      <TraitCards rubric={rubric} selectedKey={selected?.key} onSelect={setSelectedKey} />
      {selected ? (
        <TraitLevels trait={selected} azureMapping={rubric.azureMapping} />
      ) : (
        <p className="text-sm text-[var(--ink-secondary)]">{M.levelsEmpty}</p>
      )}
    </div>
  );
};

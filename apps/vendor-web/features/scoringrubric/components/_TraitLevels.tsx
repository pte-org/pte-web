"use client";

import type { ReactElement } from "react";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { traitDisplayName } from "../rubricView";
import type { AzureMappingResponse, RubricTraitDetailsResponse } from "../types";
import { AzureBandMapping } from "./_AzureBandMapping";
import { LevelList } from "./_LevelList";

interface TraitLevelsProps {
  trait: RubricTraitDetailsResponse;
  azureMapping: AzureMappingResponse | null;
}

const AZURE_SOURCE = "AZURE";

/** The level descriptions of the trait picked on its card; the Azure band table follows an Azure-scored trait. */
export const TraitLevels = ({ trait, azureMapping }: TraitLevelsProps): ReactElement => {
  const { locale, format } = useScoringRubricText();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
        {format("levelsSummary", { trait: traitDisplayName(trait, locale) })}
      </h3>
      {trait.levels.length > 0 && <LevelList levels={trait.levels} />}
      {trait.source === AZURE_SOURCE && azureMapping && <AzureBandMapping mapping={azureMapping} />}
    </div>
  );
};

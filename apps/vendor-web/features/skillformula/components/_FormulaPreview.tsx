"use client";

import type { ReactElement } from "react";
import type { FormulaBlock } from "@pte/api-client";
import { FormulaFraction } from "../../formulaBuilder/components/_FormulaFraction";
import { layoutFormula } from "../../formulaBuilder/formulaLayout";
import type { FormulaCheck } from "../hooks/useFormulaCheck";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";

/** What the blocks make, drawn, once they can be; what is wrong with them is said under the canvas. */
export const FormulaPreview = ({ blocks, check }: { blocks: readonly FormulaBlock[]; check: FormulaCheck }): ReactElement | null => {
  const { messages: M } = useSkillFormulaText();
  if (!layoutFormula(blocks)) return null;

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-[var(--ink-primary)]">{M.previewTitle}</h2>
      <FormulaFraction blocks={blocks} fallback={M.previewIncomplete} />
      <div aria-live="polite" className="text-sm">
        {check.checking && <p className="text-[var(--ink-muted)]">{M.checking}</p>}
      </div>
    </div>
  );
};

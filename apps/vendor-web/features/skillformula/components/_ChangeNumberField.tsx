"use client";

import type { ReactElement } from "react";
import { Input } from "@pte/ui";
import type { FormulaDraft } from "../hooks/useFormulaDraft";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";

/** The value of the selected number block; nothing for any other selection. */
export const ChangeNumberField = ({ draft }: { draft: FormulaDraft }): ReactElement | null => {
  const { messages: M } = useSkillFormulaText();
  const block = draft.selected;
  if (block?.type !== "NUMBER") return null;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-[var(--ink-secondary)]">{M.changeNumber}</span>
      <Input className="w-24" aria-label={M.changeNumber} inputMode="decimal" value={block.value ?? ""}
        onChange={(event) => draft.setNumber(block.id, event.target.value.trim())} />
    </div>
  );
};

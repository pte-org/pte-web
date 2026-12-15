"use client";
import type { ReactElement, ReactNode } from "react";
import type { FormulaBlock } from "@pte/api-client";
import { blockAtPath, toApiBlocks } from "../../formulaBuilder/blockTree";
import { BlockBuilder } from "../../formulaBuilder/components/_BlockBuilder";
import { useFormulaDraft } from "../../formulaBuilder/hooks/useFormulaDraft";
import type { FormulaKit } from "../../formulaBuilder/kit";
import type { ItemCheck } from "../hooks/useItemFormulaChecks";

interface ItemFormulaBuilderProps {
  /** The blocks to start from; later changes are reported, not read back. */
  formula: readonly FormulaBlock[];
  kit: FormulaKit;
  check: ItemCheck | undefined;
  onChange: (formula: FormulaBlock[]) => void;
  children: ReactNode;
}

/** The drag and drop editor of one task type's formula, with the blocks the server rejects marked. */
export const ItemFormulaBuilder = ({ formula, kit, check, onChange, children }: ItemFormulaBuilderProps): ReactElement => {
  const draft = useFormulaDraft(formula, { variablesNeedSum: false, onChange: (blocks) => onChange(toApiBlocks(blocks)) });
  const invalid = new Set((check?.result?.errors ?? []).flatMap((error) => blockAtPath(draft.blocks, error.blockPath)?.id ?? []));
  return <BlockBuilder id="item-formula-builder" kit={kit} draft={draft} singleLine
    check={{ failed: check?.failed ?? false, result: check?.result, invalid }}>{children}</BlockBuilder>;
};

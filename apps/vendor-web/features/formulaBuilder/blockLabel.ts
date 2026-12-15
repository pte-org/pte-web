import { OPERATOR_SIGNS } from "./constants";
import { fill, type FormulaKit } from "./kit";
import type { BlockTemplate } from "./types";

/** What is written on a block. */
export function blockText(block: BlockTemplate, kit: FormulaKit): string {
  if (block.type === "GROUP") return "( )";
  if (block.type === "SUM") return "Σ( )";
  if (block.type === "OPERATOR") return OPERATOR_SIGNS[block.value ?? ""] ?? block.value ?? "";
  if (block.type === "VARIABLE") return kit.variableText(block.value ?? "");
  return block.value ?? "";
}

/** The same block for a screen reader. */
export function blockName(block: BlockTemplate, kit: FormulaKit): string {
  const M = kit.messages;
  switch (block.type) {
    case "GROUP":
      return M.blockGroup;
    case "SUM":
      return M.blockSum;
    case "NUMBER":
      return fill(M.blockNumber, { value: block.value ?? "" });
    case "VARIABLE":
      return fill(M.blockVariable, { value: blockText(block, kit) });
    case "OPERATOR":
      return fill(M.blockOperator, { value: blockText(block, kit) });
  }
}

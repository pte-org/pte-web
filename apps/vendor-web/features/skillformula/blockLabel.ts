import { OPERATOR_SIGNS } from "./constants";
import type { SkillFormulaText } from "./hooks/useSkillFormulaText";
import type { BlockTemplate } from "./types";

/** What is written on a block. */
export function blockText(block: BlockTemplate): string {
  if (block.type === "GROUP") return "( )";
  if (block.type === "SUM") return "Σ( )";
  if (block.type === "OPERATOR") return OPERATOR_SIGNS[block.value ?? ""] ?? block.value ?? "";
  return block.value ?? "";
}

/** The same block for a screen reader. */
export function blockName(block: BlockTemplate, text: SkillFormulaText): string {
  switch (block.type) {
    case "GROUP":
      return text.messages.blockGroup;
    case "SUM":
      return text.messages.blockSum;
    case "NUMBER":
      return text.format("blockNumber", { value: block.value ?? "" });
    case "VARIABLE":
      return text.format("blockVariable", { value: block.value ?? "" });
    case "OPERATOR":
      return text.format("blockOperator", { value: blockText(block) });
  }
}

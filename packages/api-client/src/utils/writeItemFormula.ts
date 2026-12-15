import type { FormulaBlock } from "../types/skillformula";

const SIGNS: Record<string, string> = { "+": "+", "-": "−", "*": "×", "/": "÷" };

/**
 * An item formula as one line. `variableText` says what stands for `score:<TRAIT>` or `max:<TRAIT>`: its name, or
 * the number to substitute.
 */
export function writeItemFormula(blocks: readonly FormulaBlock[], variableText: (name: string) => string): string {
  return blocks
    .map((block) => {
      if (block.type === "VARIABLE") return variableText(block.value ?? "");
      if (block.type === "OPERATOR") return SIGNS[block.value ?? ""] ?? block.value ?? "";
      if (block.type === "NUMBER") return block.value ?? "";
      return `(${writeItemFormula(block.children ?? [], variableText)})`;
    })
    .join(" ");
}

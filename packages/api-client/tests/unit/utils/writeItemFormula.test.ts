import { describe, expect, it } from "vitest";
import type { FormulaBlock } from "../../../src/types/skillformula";
import { writeItemFormula } from "../../../src/utils/writeItemFormula";

const block = (type: FormulaBlock["type"], value: string | null, children: FormulaBlock[] | null = null): FormulaBlock =>
  ({ type, value, children });

describe("writing an item formula", () => {
  it("puts groups in brackets, writes the signs and lets the caller say what a variable is", () => {
    const blocks = [
      block("GROUP", null, [block("VARIABLE", "score:CONTENT"), block("OPERATOR", "-"), block("NUMBER", "1")]),
      block("OPERATOR", "/"),
      block("VARIABLE", "max:CONTENT"),
      block("OPERATOR", "*"),
      block("NUMBER", "100"),
    ];
    const numbers: Record<string, string> = { "score:CONTENT": "4", "max:CONTENT": "6" };

    expect(writeItemFormula(blocks, (name) => numbers[name])).toBe("(4 − 1) ÷ 6 × 100");
    expect(writeItemFormula(blocks, (name) => name)).toBe("(score:CONTENT − 1) ÷ max:CONTENT × 100");
  });
});

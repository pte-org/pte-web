import type { FormulaBlock } from "@pte/api-client";
import { OPERATOR_SIGNS } from "./constants";

/** The formula as it is drawn: text in a row, fractions, brackets and Σ. */
export type Layout =
  | { kind: "text"; text: string }
  | { kind: "row"; parts: Layout[] }
  | { kind: "fraction"; top: Layout; bottom: Layout }
  | { kind: "bracket"; sum: boolean; body: Layout };

const text = (value: string): Layout => ({ kind: "text", text: value });
const row = (parts: Layout[]): Layout => (parts.length === 1 ? parts[0] : { kind: "row", parts });

/** A side of a fraction needs no brackets of its own: the bar already groups it. */
const unwrapGroup = (layout: Layout): Layout => (layout.kind === "bracket" && !layout.sum ? layout.body : layout);

type Names = (name: string) => string;

function operand(block: FormulaBlock, stacked: boolean, names: Names): Layout | null {
  if (block.type === "NUMBER") return text(block.value ?? "");
  if (block.type === "VARIABLE") return text(names(block.value ?? ""));
  const body = sequence(block.children ?? [], stacked, names);
  if (!body) return null;
  const sum = block.type === "SUM";
  // Brackets around nothing but a fraction would say what the bar already says.
  return !sum && body.kind === "fraction" ? body : { kind: "bracket", sum, body };
}

/**
 * Lays out one level. While `stacked`, a ÷ becomes a fraction of everything multiplied or divided so far over the next
 * operand, which keeps the left-to-right meaning; inside a fraction, further ÷ are written in line.
 */
function sequence(blocks: readonly FormulaBlock[], stacked: boolean, names: Names): Layout | null {
  if (blocks.length % 2 === 0) return null;
  const divides = stacked && blocks.some((block) => block.type === "OPERATOR" && block.value === "/");
  const parts: Layout[] = [];
  let term: Layout[] = [];
  for (let index = 0; index < blocks.length; index += 2) {
    const operator = index === 0 ? null : blocks[index - 1];
    const block = blocks[index];
    if ((operator && operator.type !== "OPERATOR") || block.type === "OPERATOR") return null;
    const fraction = divides && operator?.value === "/";
    const value = operand(block, stacked && !fraction && !divides, names);
    if (!value) return null;
    if (!operator) {
      term = [value];
    } else if (operator.value === "+" || operator.value === "-") {
      parts.push(...term, text(OPERATOR_SIGNS[operator.value]));
      term = [value];
    } else if (fraction) {
      term = [{ kind: "fraction", top: unwrapGroup(row(term)), bottom: unwrapGroup(value) }];
    } else {
      const sign = operator.value === "/" ? "/" : OPERATOR_SIGNS[operator.value ?? ""];
      term.push(text(sign ?? ""), value);
    }
  }
  return row([...parts, ...term]);
}

/** Null while the blocks do not yet make a complete formula. */
export const layoutFormula = (blocks: readonly FormulaBlock[], names: Names = (name) => name): Layout | null =>
  sequence(blocks, true, names);

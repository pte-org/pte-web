import type { FormulaSum } from "@pte/api-client";
import { readableExpression } from "../skillformula/display";

/** The body of a Σ with one task type's own numbers put in for `w` and `avg`. */
export const filledBody = (body: string, weight: string, average: string): string =>
  readableExpression(body.replace(/\bavg\b/g, average).replace(/\bw\b/g, weight));

/** The whole formula with every Σ replaced by its total; the server lists the sums in the order they are written. */
export function filledFormula(expression: string, sums: readonly FormulaSum[], totalText: (total: number | null) => string): string {
  let filled = expression;
  for (const sum of sums) filled = filled.replace(`SUM(${sum.expression})`, totalText(sum.total));
  return readableExpression(filled);
}

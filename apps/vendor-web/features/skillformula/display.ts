import type { SkillFormulaText } from "./hooks/useSkillFormulaText";

/** "10 – 90", or a dash when the formula gives no score at all. */
export const scaleText = (min: number | null, max: number | null, text: SkillFormulaText): string =>
  min === null || max === null ? "—" : text.format("scaleValue", { min, max });

/** The server's one-line formula with the signs the editor shows. */
export const readableExpression = (expression: string): string =>
  expression.replace(/SUM\(/g, "Σ(").replace(/ \* /g, " × ").replace(/ - /g, " − ").replace(/ \/ /g, " ÷ ");

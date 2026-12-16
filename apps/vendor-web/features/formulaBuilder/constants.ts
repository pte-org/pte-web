/** The server's limits, checked while editing so a wrong drop is refused on the spot. */
export const FORMULA_LIMITS = {
  maxBlocks: 60,
  /** How many `( )` and Σ may sit inside one another. */
  maxDepth: 4,
  maxNumberIntegerDigits: 12,
  maxNumberDecimals: 4,
} as const;

export const OPERATORS = ["+", "-", "*", "/"] as const;

/** How an operator is written on screen. */
export const OPERATOR_SIGNS: Record<string, string> = { "+": "+", "-": "−", "*": "×", "/": "÷" };

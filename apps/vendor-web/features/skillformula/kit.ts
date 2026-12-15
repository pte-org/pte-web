import { VARIABLES } from "./constants";
import type { SkillFormulaMessages } from "./messages/en";
import type { FormulaKit } from "../formulaBuilder/kit";

/** The skill formula's side of the builder: `w` and `avg`, used inside Σ. */
export const skillFormulaKit = (messages: SkillFormulaMessages): FormulaKit => ({
  messages,
  errorLabel: (code) => (messages as Record<string, string | undefined>)[code] ?? code,
  variableText: (name) => name,
  sum: true,
  variables: VARIABLES,
  variableRows: [],
});

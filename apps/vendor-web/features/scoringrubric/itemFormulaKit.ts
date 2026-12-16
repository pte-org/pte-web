import { fill, type FormulaKit } from "../formulaBuilder/kit";
import { maxName, scoreName, variablesInWords, type VariableKind } from "./itemFormula";
import type { ItemFormulaText } from "./itemFormulaText";
import type { RubricEditText } from "./versionTypes";

export interface NamedTrait {
  key: string;
  name: string;
}

/** A trait's name without its bracketed note, short enough to sit on a block. */
export const blockTraitName = (name: string): string => name.replace(/\s*\([^()]*\)\s*$/, "");

/** `Content: earned` and `Content: max`, from the trait names on screen. */
export const variableWording = (names: ReadonlyMap<string, string>, text: RubricEditText) =>
  (kind: VariableKind, trait: string): string =>
    fill(kind === "score" ? text.variableScore : text.variableMax, { trait: names.get(trait) ?? trait });

/** The item formula's side of the builder: each trait's points and maximum, without Σ. */
export function itemFormulaKit(traits: readonly NamedTrait[], copy: ItemFormulaText, text: RubricEditText): FormulaKit {
  const words = variableWording(new Map(traits.map((trait) => [trait.key, trait.name])), text);
  return {
    messages: copy,
    errorLabel: (code) => (copy as Record<string, string | undefined>)[code] ?? code,
    variableText: (name) => variablesInWords(name, words),
    sum: false,
    variables: [],
    variableRows: traits.map((trait) => ({
      label: trait.name,
      variables: [
        { name: scoreName(trait.key), chip: copy.chipScore },
        { name: maxName(trait.key), chip: copy.chipMax },
      ],
    })),
  };
}

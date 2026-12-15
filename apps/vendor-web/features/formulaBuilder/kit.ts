/** What a feature tells the block builder: its copy and the variables its formulas are made of. */
export interface BuilderMessages {
  paletteTitle: string;
  paletteHint: string;
  numberLabel: string;
  addNumber: string;
  addNumberEmpty: string;
  numberInvalid: string;
  blockNumber: string;
  blockOperator: string;
  blockVariable: string;
  blockGroup: string;
  blockSum: string;
  canvasTitle: string;
  insertHere: string;
  dropHere: string;
  canvasEmpty: string;
  remove: string;
  changeNumber: string;
  previewFailed: string;
}

export interface PaletteVariable {
  name: string;
  /** What its palette button says; the row it sits in says the rest. */
  chip: string;
}

export interface PaletteVariableRow {
  label: string;
  variables: readonly PaletteVariable[];
}

export interface FormulaKit {
  messages: BuilderMessages;
  /** A code from the API or the drop rules, in words. */
  errorLabel: (code: string) => string;
  /** What a variable is called on a block in the formula. */
  variableText: (name: string) => string;
  /** Whether the formula has Σ; where it has, variables may only stand inside one. */
  sum: boolean;
  /** Variables offered beside the operators, under their own names. */
  variables: readonly string[];
  /** Variables offered in labelled groups. */
  variableRows: readonly PaletteVariableRow[];
}

export const fill = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));

import type { FormulaBlock, FormulaBlockType } from "@pte/api-client";

/** A block while it is edited: the API block plus an id that stays with it when it moves. */
export interface EditorBlock {
  id: string;
  type: FormulaBlockType;
  value: string | null;
  children: EditorBlock[] | null;
}

/** A place between blocks: before position `index` of a container, or of the formula when `containerId` is null. */
export interface Slot {
  containerId: string | null;
  index: number;
}

/** Why a block cannot go somewhere; the codes are the ones the server answers with. */
export type DropProblem =
  | "FORMULA_VARIABLE_OUTSIDE_SUM"
  | "FORMULA_NESTED_SUM"
  | "FORMULA_TOO_DEEP"
  | "FORMULA_TOO_MANY_BLOCKS"
  | "DROP_INTO_ITSELF";

/** What the palette hands over: a block without its id. */
export type BlockTemplate = Pick<FormulaBlock, "type" | "value">;

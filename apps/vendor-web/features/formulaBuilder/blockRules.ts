import { countBlocks, locate } from "./blockTree";
import { FORMULA_LIMITS } from "./constants";
import type { DropProblem, EditorBlock } from "./types";

/** How many containers deep a subtree goes, counting itself. */
const height = (block: EditorBlock): number =>
  block.children ? 1 + Math.max(0, ...block.children.map(height)) : 0;

const containsSum = (block: EditorBlock): boolean =>
  block.type === "SUM" || (block.children?.some(containsSum) ?? false);

/** Whether the subtree has a `w` or `avg` that no Σ of its own covers. */
const hasFreeVariable = (block: EditorBlock): boolean => {
  if (block.type === "VARIABLE") return true;
  if (block.type === "SUM") return false;
  return block.children?.some(hasFreeVariable) ?? false;
};

export interface DropRules {
  /** False for a formula without Σ, where a variable may stand anywhere. */
  variablesNeedSum?: boolean;
}

/**
 * Why `block` may not be placed inside the container `containerId` (null: the formula itself), or null when it may.
 * `block` is either new or already in the tree, in which case placing it is a move.
 */
export function dropProblem(
  blocks: readonly EditorBlock[],
  block: EditorBlock,
  containerId: string | null,
  { variablesNeedSum = true }: DropRules = {},
): DropProblem | null {
  const target = containerId === null ? null : locate(blocks, containerId);
  const path = target ? [...target.ancestors, target.block] : [];
  if (path.some((container) => container.id === block.id)) return "DROP_INTO_ITSELF";
  const insideSum = path.some((container) => container.type === "SUM");
  if (variablesNeedSum && !insideSum && hasFreeVariable(block)) return "FORMULA_VARIABLE_OUTSIDE_SUM";
  if (insideSum && containsSum(block)) return "FORMULA_NESTED_SUM";
  if (path.length + height(block) > FORMULA_LIMITS.maxDepth) return "FORMULA_TOO_DEEP";
  const added = locate(blocks, block.id) ? 0 : countBlocks([block]);
  if (countBlocks(blocks) + added > FORMULA_LIMITS.maxBlocks) return "FORMULA_TOO_MANY_BLOCKS";
  return null;
}

/** Plain digits, as the server reads them: no sign or exponent, a bounded number of digits. */
export function isValidNumber(text: string): boolean {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(text);
  if (!match) return false;
  const integer = match[1].replace(/^0+/, "");
  const decimals = (match[2] ?? "").replace(/0+$/, "");
  return (
    integer.length <= FORMULA_LIMITS.maxNumberIntegerDigits && decimals.length <= FORMULA_LIMITS.maxNumberDecimals
  );
}

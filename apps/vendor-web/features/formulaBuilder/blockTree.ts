import type { FormulaBlock } from "@pte/api-client";
import type { BlockTemplate, EditorBlock, Slot } from "./types";

const isContainer = (type: FormulaBlock["type"]): boolean => type === "GROUP" || type === "SUM";

let nextId = 0;
const newId = (): string => `block-${(nextId += 1)}`;

export const createBlock = (template: BlockTemplate): EditorBlock => ({
  id: newId(),
  type: template.type,
  value: template.value,
  children: isContainer(template.type) ? [] : null,
});

export const toEditorBlocks = (blocks: readonly FormulaBlock[]): EditorBlock[] =>
  blocks.map((block) => ({
    id: newId(),
    type: block.type,
    value: block.value ?? null,
    children: isContainer(block.type) ? toEditorBlocks(block.children ?? []) : null,
  }));

export const toApiBlocks = (blocks: readonly EditorBlock[]): FormulaBlock[] =>
  blocks.map((block) => ({
    type: block.type,
    value: block.value,
    children: block.children ? toApiBlocks(block.children) : null,
  }));

export interface Located {
  block: EditorBlock;
  /** The containers around the block, outermost first. */
  ancestors: EditorBlock[];
  index: number;
}

export function locate(blocks: readonly EditorBlock[], id: string, ancestors: EditorBlock[] = []): Located | null {
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (block.id === id) return { block, ancestors, index };
    if (block.children) {
      const found = locate(block.children, id, [...ancestors, block]);
      if (found) return found;
    }
  }
  return null;
}

export const slotOf = (located: Located): Slot => ({
  containerId: located.ancestors.at(-1)?.id ?? null,
  index: located.index,
});

/** The blocks of a container, or of the formula itself. */
export const blocksIn = (blocks: readonly EditorBlock[], containerId: string | null): readonly EditorBlock[] =>
  containerId === null ? blocks : (locate(blocks, containerId)?.block.children ?? []);

/** Rebuilds the tree with one container's blocks changed. */
function changeContainer(
  blocks: readonly EditorBlock[],
  containerId: string | null,
  change: (children: readonly EditorBlock[]) => EditorBlock[],
): EditorBlock[] {
  if (containerId === null) return change(blocks);
  return blocks.map((block) => {
    if (!block.children) return block;
    if (block.id === containerId) return { ...block, children: change(block.children) };
    return { ...block, children: changeContainer(block.children, containerId, change) };
  });
}

export const insertBlock = (blocks: readonly EditorBlock[], slot: Slot, block: EditorBlock): EditorBlock[] =>
  changeContainer(blocks, slot.containerId, (children) => [
    ...children.slice(0, slot.index),
    block,
    ...children.slice(slot.index),
  ]);

export function removeBlock(blocks: readonly EditorBlock[], id: string): EditorBlock[] {
  const located = locate(blocks, id);
  if (!located) return [...blocks];
  return changeContainer(blocks, slotOf(located).containerId, (children) => children.filter((child) => child.id !== id));
}

/** `slot.index` counts the positions before the move, as the gaps on screen do. */
export function moveBlock(blocks: readonly EditorBlock[], id: string, slot: Slot): EditorBlock[] {
  const located = locate(blocks, id);
  if (!located) return [...blocks];
  const from = slotOf(located);
  const shift = from.containerId === slot.containerId && from.index < slot.index ? 1 : 0;
  return insertBlock(removeBlock(blocks, id), { ...slot, index: slot.index - shift }, located.block);
}

export const setBlockValue = (blocks: readonly EditorBlock[], id: string, value: string): EditorBlock[] =>
  blocks.map((block) => {
    if (block.id === id) return { ...block, value };
    return block.children ? { ...block, children: setBlockValue(block.children, id, value) } : block;
  });

export const countBlocks = (blocks: readonly EditorBlock[]): number =>
  blocks.reduce((total, block) => total + 1 + countBlocks(block.children ?? []), 0);

/** The block at a server error path such as `4.0.2`; null for the formula as a whole or a path that is gone. */
export function blockAtPath(blocks: readonly EditorBlock[], path: string): EditorBlock | null {
  if (!path) return null;
  let level: readonly EditorBlock[] = blocks;
  let found: EditorBlock | null = null;
  for (const part of path.split(".")) {
    found = level[Number(part)] ?? null;
    if (!found) return null;
    level = found.children ?? [];
  }
  return found;
}

"use client";

import { useState } from "react";
import type { FormulaBlock } from "@pte/api-client";
import { dropProblem, type DropRules } from "../blockRules";
import {
  blocksIn, createBlock, insertBlock, locate, moveBlock, removeBlock, setBlockValue, slotOf, toEditorBlocks,
} from "../blockTree";
import type { BlockTemplate, DropProblem, EditorBlock, Slot } from "../types";

export interface FormulaDraft {
  blocks: EditorBlock[];
  /** Where a block added from the palette goes. */
  cursor: Slot;
  selected: EditorBlock | null;
  /** Why the last drop or click was refused; cleared by the next change. */
  refusal: DropProblem | null;
  add: (template: BlockTemplate, slot?: Slot) => void;
  move: (id: string, slot: Slot) => void;
  remove: (id: string) => void;
  setNumber: (id: string, value: string) => void;
  select: (id: string) => void;
  placeCursor: (slot: Slot) => void;
}

export interface FormulaDraftOptions extends DropRules {
  /** Told the blocks after every change, for a caller that keeps the formula in its own state. */
  onChange?: (blocks: EditorBlock[]) => void;
}

/** The blocks being edited, with the rules that refuse a wrong drop on the spot. */
export function useFormulaDraft(initial: readonly FormulaBlock[], options: FormulaDraftOptions = {}): FormulaDraft {
  const [blocks, setBlocks] = useState(() => toEditorBlocks(initial));
  const [wanted, setCursor] = useState<Slot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<DropProblem | null>(null);

  // A cursor left behind in a removed container falls back to the end of the formula.
  const stillThere = wanted && (wanted.containerId === null || locate(blocks, wanted.containerId))
    && wanted.index <= blocksIn(blocks, wanted.containerId).length;
  const cursor: Slot = stillThere ? wanted : { containerId: null, index: blocks.length };

  const change = (next: EditorBlock[]): void => {
    setBlocks(next);
    setRefusal(null);
    options.onChange?.(next);
  };

  const add = (template: BlockTemplate, slot: Slot = cursor): void => {
    const block = createBlock(template);
    const problem = dropProblem(blocks, block, slot.containerId, options);
    if (problem) return setRefusal(problem);
    change(insertBlock(blocks, slot, block));
    // A new container is filled next; anything else is followed by the next block.
    setCursor(block.children ? { containerId: block.id, index: 0 } : { ...slot, index: slot.index + 1 });
    setSelectedId(block.id);
  };

  const move = (id: string, slot: Slot): void => {
    const located = locate(blocks, id);
    if (!located) return;
    const problem = dropProblem(blocks, located.block, slot.containerId, options);
    if (problem) return setRefusal(problem);
    change(moveBlock(blocks, id, slot));
    setSelectedId(id);
  };

  const remove = (id: string): void => {
    const located = locate(blocks, id);
    if (!located) return;
    change(removeBlock(blocks, id));
    setCursor(slotOf(located));
    setSelectedId(null);
  };

  return {
    blocks,
    cursor,
    selected: selectedId ? (locate(blocks, selectedId)?.block ?? null) : null,
    refusal,
    add,
    move,
    remove,
    setNumber: (id, value) => change(setBlockValue(blocks, id, value)),
    select: setSelectedId,
    placeCursor: (slot) => {
      setCursor(slot);
      setRefusal(null);
    },
  };
}

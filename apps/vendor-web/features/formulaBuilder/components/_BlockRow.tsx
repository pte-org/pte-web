"use client";

import { createContext, Fragment, useContext, type KeyboardEvent, type ReactElement } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { cn } from "@pte/ui";
import { blockName, blockText } from "../blockLabel";
import type { FormulaDraft } from "../hooks/useFormulaDraft";
import { fill, type FormulaKit } from "../kit";
import type { EditorBlock, Slot } from "../types";

interface CanvasState {
  draft: FormulaDraft;
  /** Blocks the server reported as wrong. */
  invalid: ReadonlySet<string>;
  kit: FormulaKit;
  /** No level wraps; the canvas around them scrolls instead. */
  singleLine?: boolean;
}

/** A level wraps within the canvas unless the formula is kept on one line. */
const flow = (singleLine: boolean | undefined): string => (singleLine ? "flex-nowrap" : "max-w-full flex-wrap");

export const CanvasContext = createContext<CanvasState | null>(null);

const useCanvas = (): CanvasState => {
  const state = useContext(CanvasContext);
  if (!state) throw new Error("CanvasContext is missing");
  return state;
};

const CHIP_CLASS = "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-2 font-mono text-sm "
  + "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40";

/** One background per nesting level, so each pair of brackets reads as one box. */
const DEPTH_CLASS = [
  "bg-[var(--sky-tint)]", "bg-[var(--cream-tint)]", "bg-[var(--mint-tint)]", "bg-[var(--blush-tint)]",
];

const REMOVE_CLASS = "absolute -right-2 -top-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full border "
  + "border-[var(--blush-action)] bg-[var(--surface-card)] text-sm leading-none text-[var(--blush-action)] "
  + "hover:bg-[var(--blush-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40";

const chipTone = (selected: boolean, invalid: boolean): string =>
  cn(
    "border-[var(--control-border)] bg-[var(--surface-card)] text-[var(--ink-primary)]",
    selected && "border-[var(--brand)] ring-2 ring-[var(--brand)]/40",
    invalid && "border-[var(--blush-action)] ring-2 ring-[var(--blush-action)]/50",
  );

/** A place between blocks: a drop target while dragging and the insertion cursor on click. */
const Gap = ({ slot, empty }: { slot: Slot; empty: boolean }): ReactElement => {
  const { draft, kit } = useCanvas();
  const { setNodeRef, isOver } = useDroppable({
    id: `gap:${slot.containerId ?? "root"}:${slot.index}`, data: { slot },
  });
  const atCursor = draft.cursor.containerId === slot.containerId && draft.cursor.index === slot.index;

  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-label={empty ? kit.messages.dropHere : fill(kit.messages.insertHere, { position: slot.index + 1 })}
      aria-pressed={atCursor}
      onClick={() => draft.placeCursor(slot)}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded",
        empty ? "w-9 border border-dashed border-[var(--control-border)]" : "w-2.5",
        isOver && "bg-[var(--brand)]/30",
      )}
    >
      {atCursor && <span aria-hidden="true" className="h-6 w-0.5 rounded-full bg-[var(--brand)]" />}
    </button>
  );
};

const Block = ({ block, depth }: { block: EditorBlock; depth: number }): ReactElement => {
  const { draft, invalid, kit, singleLine } = useCanvas();
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: block.id, data: { blockId: block.id, template: block },
  });
  const selected = draft.selected?.id === block.id;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      draft.remove(block.id);
      return;
    }
    listeners?.onKeyDown?.(event);
  };
  const handle = (content: string, className: string): ReactElement => (
    <button type="button" {...attributes} {...listeners} onKeyDown={onKeyDown} onClick={() => draft.select(block.id)}
      aria-label={blockName(block, kit)} aria-pressed={selected} className={cn(CHIP_CLASS, "cursor-grab", className)}>
      {content}
    </button>
  );

  // Only the selected block offers to be removed, at its own corner; Delete on the keyboard does the same.
  const removeButton = selected && !isDragging && (
    <button type="button" aria-label={kit.messages.remove} title={kit.messages.remove} className={REMOVE_CLASS}
      onClick={() => draft.remove(block.id)}>
      ×
    </button>
  );

  if (!block.children) {
    return (
      <span ref={setNodeRef} className={cn("relative inline-flex", isDragging && "opacity-40")}>
        {handle(blockText(block, kit), chipTone(selected, invalid.has(block.id)))}
        {removeButton}
      </span>
    );
  }
  const bracket = chipTone(selected, invalid.has(block.id));
  return (
    <span
      ref={setNodeRef}
      data-container
      className={cn(
        "relative inline-flex items-center rounded-lg p-1 [&:hover:not(:has([data-container]:hover))]:ring-2",
        flow(singleLine),
        "[&:hover:not(:has([data-container]:hover))]:ring-[var(--brand)]/40",
        DEPTH_CLASS[depth % DEPTH_CLASS.length],
        isDragging && "opacity-40",
      )}
    >
      {handle(block.type === "SUM" ? "Σ(" : "(", bracket)}
      <BlockRow blocks={block.children} containerId={block.id} depth={depth + 1} />
      {handle(")", bracket)}
      {removeButton}
    </span>
  );
};

interface BlockRowProps {
  blocks: readonly EditorBlock[];
  containerId: string | null;
  depth: number;
}

/** The blocks of one level on one line, with a gap before, between and after them. */
export const BlockRow = ({ blocks, containerId, depth }: BlockRowProps): ReactElement => {
  const { singleLine } = useCanvas();
  return (
    <span className={cn("inline-flex items-center gap-y-1.5", flow(singleLine))}>
      <Gap slot={{ containerId, index: 0 }} empty={blocks.length === 0} />
      {blocks.map((block, index) => (
        <Fragment key={block.id}>
          <Block block={block} depth={depth} />
          <Gap slot={{ containerId, index: index + 1 }} empty={false} />
        </Fragment>
      ))}
    </span>
  );
};

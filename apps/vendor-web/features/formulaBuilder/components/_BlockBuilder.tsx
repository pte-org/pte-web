"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, useDroppable, useSensor,
  useSensors, type CollisionDetection, type DragEndEvent,
} from "@dnd-kit/core";
import { blockText } from "../blockLabel";
import type { FormulaDraft } from "../hooks/useFormulaDraft";
import type { FormulaKit } from "../kit";
import type { BlockTemplate, Slot } from "../types";
import { BlockPalette } from "./_BlockPalette";
import { BlockRow, CanvasContext } from "./_BlockRow";
import { ChangeNumberField } from "./_ChangeNumberField";
import { formulaErrorCodes, FormulaIssues, type BuilderCheck } from "./_FormulaIssues";

const CANVAS_ID = "formula-canvas";
const DRAG_START_DISTANCE = 5;
/** Space picks a block up; Enter stays a click, which selects or adds it. */
const KEYBOARD_CODES = { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] };

/** A drop anywhere on the canvas goes to the nearest gap; a drop outside it goes nowhere. */
const nearestGap: CollisionDetection = (args) => {
  if (args.pointerCoordinates) {
    const hits = pointerWithin(args);
    if (hits.length === 0) return [];
    const gaps = hits.filter((hit) => hit.id !== CANVAS_ID);
    if (gaps.length > 0) return gaps;
  }
  return closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter((container) => container.id !== CANVAS_ID),
  });
};

/** On one line the canvas scrolls sideways; `w-0 min-w-full` keeps a long formula from widening the page. */
const ONE_LINE_CLASS = "w-0 min-w-full overflow-x-auto whitespace-nowrap";

const Canvas = ({ children, label, invalid, singleLine }: {
  children: ReactNode; label: string; invalid: boolean; singleLine: boolean;
}): ReactElement => {
  const { setNodeRef } = useDroppable({ id: CANVAS_ID });
  const border = invalid ? "border-[var(--blush-action)]" : "border-[var(--shell-border)]";
  return (
    <div ref={setNodeRef} role="group" aria-label={label}
      className={`min-h-24 rounded-lg border ${border} bg-[var(--surface-subtle)] p-4${singleLine ? ` ${ONE_LINE_CLASS}` : ""}`}>
      {children}
    </div>
  );
};

interface BlockBuilderProps {
  /** Unique on the page; dnd-kit names its screen reader regions after it. */
  id: string;
  kit: FormulaKit;
  draft: FormulaDraft;
  check: BuilderCheck;
  /** Keeps the formula on one line that scrolls sideways, instead of wrapping. */
  singleLine?: boolean;
  /** Shown under the formula. */
  children?: ReactNode;
}

/** The palette and the formula it is dragged into. */
export const BlockBuilder = ({ id, kit, draft, check, singleLine = false, children }: BlockBuilderProps): ReactElement => {
  const M = kit.messages;
  const [dragged, setDragged] = useState<BlockTemplate | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_START_DISTANCE } }),
    useSensor(KeyboardSensor, { keyboardCodes: KEYBOARD_CODES }),
  );

  const issueProps = { check, refusal: draft.refusal, empty: draft.blocks.length === 0 };

  const onDragEnd = ({ active, over }: DragEndEvent): void => {
    setDragged(null);
    const slot = over?.data.current?.slot as Slot | undefined;
    if (!slot) return;
    const data = active.data.current as { blockId?: string; template: BlockTemplate };
    if (data.blockId) draft.move(data.blockId, slot);
    else draft.add(data.template, slot);
  };

  return (
    <DndContext id={id} sensors={sensors} collisionDetection={nearestGap} onDragEnd={onDragEnd}
      onDragCancel={() => setDragged(null)}
      onDragStart={({ active }) => setDragged((active.data.current?.template as BlockTemplate | undefined) ?? null)}>
      <div className="space-y-4">
        <BlockPalette kit={kit} onAdd={(template) => draft.add(template)} />
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">{M.canvasTitle}</h2>
        <div className="space-y-1.5">
          <CanvasContext.Provider value={{ draft, invalid: check.invalid, kit, singleLine }}>
            <Canvas label={M.canvasTitle} invalid={formulaErrorCodes(issueProps).length > 0} singleLine={singleLine}>
              <BlockRow blocks={draft.blocks} containerId={null} depth={0} />
              {draft.blocks.length === 0 && (
                <span className="ml-2 align-middle text-sm text-[var(--ink-muted)]">{M.canvasEmpty}</span>
              )}
            </Canvas>
          </CanvasContext.Provider>
          <FormulaIssues {...issueProps} kit={kit} />
        </div>
        <ChangeNumberField draft={draft} kit={kit} />
        {children}
      </div>
      <DragOverlay>
        {dragged && (
          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-md border border-[var(--brand)] bg-[var(--surface-card)] px-3 font-mono text-sm text-[var(--ink-primary)] shadow-card">
            {blockText(dragged, kit)}
          </span>
        )}
      </DragOverlay>
    </DndContext>
  );
};

"use client";

import { useState, type ReactElement } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Input } from "@pte/ui";
import { blockName, blockText } from "../blockLabel";
import { isValidNumber } from "../blockRules";
import { FORMULA_LIMITS, OPERATORS, VARIABLES } from "../constants";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import type { BlockTemplate } from "../types";

const TEMPLATES: readonly BlockTemplate[] = [
  ...OPERATORS.map((value): BlockTemplate => ({ type: "OPERATOR", value })),
  { type: "GROUP", value: null },
  { type: "SUM", value: null },
  ...VARIABLES.map((value): BlockTemplate => ({ type: "VARIABLE", value })),
];

interface PaletteItemProps {
  template: BlockTemplate;
  label: string;
  name: string;
  disabled?: boolean;
  onAdd: (template: BlockTemplate) => void;
}

const PaletteItem = ({ template, label, name, disabled = false, onAdd }: PaletteItemProps): ReactElement => {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: `palette:${template.type}:${template.type === "NUMBER" ? "" : template.value}`, data: { template }, disabled,
  });
  return (
    <button ref={setNodeRef} type="button" {...attributes} {...listeners} onClick={() => onAdd(template)}
      disabled={disabled} aria-label={name}
      className="inline-flex h-9 min-w-9 cursor-grab items-center justify-center rounded-md border border-dashed border-[var(--control-border)] bg-[var(--surface-card)] px-3 font-mono text-sm text-[var(--ink-primary)] hover:border-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40 disabled:cursor-not-allowed disabled:opacity-50">
      {label}
    </button>
  );
};

/** The blocks that can be used; each is dragged into the formula, or clicked to add at the cursor. */
export const BlockPalette = ({ onAdd }: { onAdd: (template: BlockTemplate) => void }): ReactElement => {
  const text = useSkillFormulaText();
  const { messages: M, format } = text;
  const [number, setNumber] = useState("");
  const valid = isValidNumber(number);
  const numberBlock: BlockTemplate = { type: "NUMBER", value: number };
  const addNumber = (): void => {
    if (valid) onAdd(numberBlock);
  };

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-[var(--ink-primary)]">{M.paletteTitle}</h2>
      <p className="text-sm text-[var(--ink-secondary)]">{M.paletteHint}</p>
      <div className="flex flex-wrap items-center gap-2">
        {TEMPLATES.map((template) => (
          <PaletteItem key={`${template.type}:${template.value}`} template={template} label={blockText(template)}
            name={blockName(template, text)} onAdd={onAdd} />
        ))}
        <Input className="w-24" aria-label={M.numberLabel} inputMode="decimal" value={number}
          onChange={(event) => setNumber(event.target.value.trim())}
          onKeyDown={(event) => event.key === "Enter" && addNumber()} />
        <PaletteItem template={numberBlock} label={valid ? format("addNumber", { value: number }) : M.addNumberEmpty}
          name={valid ? blockName(numberBlock, text) : M.addNumberEmpty} disabled={!valid} onAdd={onAdd} />
      </div>
      {number !== "" && !valid && (
        <p className="text-sm text-[var(--blush-action)]" role="alert">
          {format("numberInvalid", {
            integer: FORMULA_LIMITS.maxNumberIntegerDigits, decimals: FORMULA_LIMITS.maxNumberDecimals,
          })}
        </p>
      )}
    </div>
  );
};

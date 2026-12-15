"use client";

import { useState, type ReactElement } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Input } from "@pte/ui";
import { blockName, blockText } from "../blockLabel";
import { isValidNumber } from "../blockRules";
import { FORMULA_LIMITS, OPERATORS } from "../constants";
import { fill, type FormulaKit } from "../kit";
import type { BlockTemplate } from "../types";

const variableBlock = (name: string): BlockTemplate => ({ type: "VARIABLE", value: name });

/** Operators and brackets, plus Σ and the plain variables where the formula has them. */
const templates = (kit: FormulaKit): BlockTemplate[] => [
  ...OPERATORS.map((value): BlockTemplate => ({ type: "OPERATOR", value })),
  { type: "GROUP", value: null },
  ...(kit.sum ? [{ type: "SUM", value: null } as const] : []),
  ...kit.variables.map(variableBlock),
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
export const BlockPalette = ({ kit, onAdd }: { kit: FormulaKit; onAdd: (template: BlockTemplate) => void }): ReactElement => {
  const M = kit.messages;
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
      {kit.variableRows.length > 0 && (
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          {kit.variableRows.map((row) => (
            <div key={row.label} role="group" aria-label={row.label} className="flex items-center gap-2">
              <span className="text-sm text-[var(--ink-primary)]">{row.label}</span>
              {row.variables.map((variable) => (
                <PaletteItem key={variable.name} template={variableBlock(variable.name)} label={variable.chip}
                  name={blockName(variableBlock(variable.name), kit)} onAdd={onAdd} />
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {templates(kit).map((template) => (
          <PaletteItem key={`${template.type}:${template.value}`} template={template} label={blockText(template, kit)}
            name={blockName(template, kit)} onAdd={onAdd} />
        ))}
        <Input className="w-24" aria-label={M.numberLabel} inputMode="decimal" value={number}
          onChange={(event) => setNumber(event.target.value.trim())}
          onKeyDown={(event) => event.key === "Enter" && addNumber()} />
        <PaletteItem template={numberBlock} label={valid ? fill(M.addNumber, { value: number }) : M.addNumberEmpty}
          name={valid ? blockName(numberBlock, kit) : M.addNumberEmpty} disabled={!valid} onAdd={onAdd} />
      </div>
      {number !== "" && !valid && (
        <p className="text-sm text-[var(--blush-action)]" role="alert">
          {fill(M.numberInvalid, {
            integer: FORMULA_LIMITS.maxNumberIntegerDigits, decimals: FORMULA_LIMITS.maxNumberDecimals,
          })}
        </p>
      )}
    </div>
  );
};

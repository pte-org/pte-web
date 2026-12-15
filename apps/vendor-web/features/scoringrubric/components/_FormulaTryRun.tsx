"use client";
import { useState, type ReactElement } from "react";
import { Input } from "@pte/ui";
import type { RubricTaskParameters } from "@pte/api-client";
import { fill } from "../../formulaBuilder/kit";
import { traitMaximum, type TryInput } from "../itemFormula";
import type { NamedTrait } from "../itemFormulaKit";
import type { ItemFormulaText } from "../itemFormulaText";
import type { ItemCheck } from "../hooks/useItemFormulaChecks";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";

interface FormulaTryRunProps {
  traits: readonly NamedTrait[];
  value: RubricTaskParameters;
  check: ItemCheck | undefined;
  input: TryInput;
  copy: ItemFormulaText;
  onInput: (input: TryInput) => void;
}

interface Field {
  id: string;
  name: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

const isWhole = (text: string, { min, max }: Field): boolean => {
  const parsed = Number(text);
  return text.trim() !== "" && Number.isInteger(parsed) && parsed >= min && parsed <= max;
};

/** What the try-out says: the score, or why there is none yet. */
function scoreText({ check, traits, copy }: Pick<FormulaTryRunProps, "check" | "traits" | "copy">): string {
  if (!check || check.checking) return copy.checking;
  if (check.failed) return copy.tryFailed;
  const sample = check.result?.valid ? check.result.sample : null;
  if (!sample) return copy.tryInvalid;
  if (!sample.gate) return String(sample.itemScore);
  return fill(copy.gated, { trait: traits.find((trait) => trait.key === sample.gate)?.name ?? sample.gate });
}

/**
 * Points typed in to see what the formula makes of them. A wrong field is only outlined, so no row moves: what is
 * wrong is said under the fields, and no score is shown while they do not hold what it was worked from.
 */
export const FormulaTryRun = ({ traits, value, check, input, copy, onInput }: FormulaTryRunProps): ReactElement => {
  // What is typed in a field while it is not a whole number in range; it never reaches the sample.
  const [wrong, setWrong] = useState<Readonly<Record<string, string>>>({});
  const perWord = traits.some((trait) => traitMaximum(value, trait.key) === null);
  const words: Field[] = perWord
    ? [{ id: "words", name: copy.words, value: input.words, min: 1, max: RUBRIC_EDIT_CONFIG.maxWords,
      onChange: (next) => onInput({ ...input, words: next }) }]
    : [];
  const fields: Field[] = [...words, ...traits.map((trait) => {
    const max = traitMaximum(value, trait.key) ?? input.words;
    return { id: `trait-${trait.key}`, name: trait.name, value: Math.min(input.scores[trait.key] ?? max, max), min: 0, max,
      onChange: (next: number) => onInput({ ...input, scores: { ...input.scores, [trait.key]: next } }) };
  })];
  const invalid = fields.filter((field) => wrong[field.id] !== undefined);

  const type = (field: Field, text: string | null): void => {
    const keep = text !== null && !isWhole(text, field);
    setWrong((before) => {
      const next = { ...before };
      if (keep) next[field.id] = text;
      else delete next[field.id];
      return next;
    });
    if (text !== null && !keep) field.onChange(Number(text));
  };

  return (
    <div className="space-y-2 rounded-lg border border-[var(--shell-border)] p-3">
      <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{copy.tryTitle}</h3>
      {/* A score sheet, filled column by column: a long trait name takes its own line without moving the others. */}
      <div className="max-w-3xl gap-x-12 lg:columns-2">
        {fields.map((field) => {
          const id = `try-${field.id}`;
          const most = field.id === "words" ? null : `/${field.max}`;
          return (
            <div key={field.id} className="mb-2 flex break-inside-avoid items-center gap-2">
              <label htmlFor={id} className="min-w-0 flex-1 text-sm text-[var(--ink-primary)]">{field.name}</label>
              <div className="w-20 shrink-0">
                <Input id={id} type="number" inputMode="numeric" step={1} min={field.min} max={field.max}
                  aria-describedby={most ? `${id}-max` : undefined} invalid={wrong[field.id] !== undefined}
                  value={wrong[field.id] ?? String(field.value)} onChange={(event) => type(field, event.target.value)}
                  onBlur={() => type(field, null)} />
              </div>
              <span id={`${id}-max`} className="w-10 shrink-0 text-xs text-[var(--ink-muted)]">{most}</span>
            </div>
          );
        })}
      </div>
      <div aria-live="polite" className="space-y-1 text-[12.5px] font-medium text-[var(--blush-action)]">
        {invalid.map((field) => <p key={field.id}>
          {fill(copy.invalidNumber, { field: field.name, min: field.min, max: field.max })}
        </p>)}
      </div>
      <p className="text-sm text-[var(--ink-primary)]">
        {copy.score}: <output data-formula-score className="font-semibold">
          {invalid.length > 0 ? "—" : scoreText({ check, traits, copy })}
        </output>
      </p>
    </div>
  );
};

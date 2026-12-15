"use client";
import { useState, type ReactElement, type ReactNode } from "react";
import { ConfirmDialog, RadioCard, Select, useLocale } from "@pte/ui";
import type { FormulaBlock, RubricTaskParameters, ScoreRounding, TaskTypeRubricResponse } from "@pte/api-client";
import { FormulaFraction } from "../../formulaBuilder/components/_FormulaFraction";
import { layoutFormula } from "../../formulaBuilder/formulaLayout";
import { defaultItemFormula, withItemFormula, type TryInput } from "../itemFormula";
import { blockTraitName, itemFormulaKit } from "../itemFormulaKit";
import { ITEM_FORMULA_TEXT } from "../itemFormulaText";
import type { ItemCheck } from "../hooks/useItemFormulaChecks";
import type { RubricEditText } from "../versionTypes";
import { FormulaOutcome } from "./_FormulaOutcome";
import { ItemFormulaBuilder } from "./_ItemFormulaBuilder";

const ROUNDINGS: readonly ScoreRounding[] = ["HALF_UP", "HALF_EVEN", "FLOOR", "CEILING"];

interface ItemFormulaTabProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  check: ItemCheck | undefined;
  input: TryInput;
  disabled: boolean;
  text: RubricEditText;
  taskSelector: ReactNode;
  onChange: (value: RubricTaskParameters) => void;
  onInput: (input: TryInput) => void;
}

/**
 * How one task type's item score is worked out: the default formula or one built from blocks, and the rounding.
 * A version that can no longer change shows the same, drawn and without the blocks.
 */
export const ItemFormulaTab = ({ rubric, value, check, input, disabled, text: T, taskSelector, onChange, onInput }: ItemFormulaTabProps): ReactElement => {
  const { locale } = useLocale();
  const copy = ITEM_FORMULA_TEXT[locale === "vi" ? "vi" : "en"];
  const [resetting, setResetting] = useState(false);
  const traits = rubric.traits.map((trait) => ({
    key: trait.key, name: blockTraitName(locale === "vi" ? trait.displayNameVi : trait.displayNameEn),
  }));
  const defaults = defaultItemFormula(traits.map((trait) => trait.key));
  const kit = itemFormulaKit(traits, copy, T);
  const custom = Boolean(value.itemFormula);
  const rounding = value.itemRounding ?? "HALF_UP";
  const setFormula = (formula: FormulaBlock[] | null): void => onChange(withItemFormula(value, formula, rounding));
  const outcome = <FormulaOutcome key={rubric.taskType} traits={traits} value={value} check={check} input={input} copy={copy} onInput={onInput} />;

  return <section className="rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] shadow-card">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--shell-border)] px-5 py-3">
      <h2 className="text-base font-semibold text-[var(--ink-primary)]">{T.tabFormula}</h2>
      {taskSelector}
    </div>
    <div className="space-y-5 p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <fieldset className="flex flex-wrap gap-3">
          <legend className="sr-only">{copy.modeLabel}</legend>
          <RadioCard name="item-formula-mode" label={copy.modeDefault} hint={copy.modeDefaultHint} checked={!custom}
            disabled={disabled} onChange={() => setResetting(true)} />
          <RadioCard name="item-formula-mode" label={copy.modeCustom} hint={copy.modeCustomHint} checked={custom}
            disabled={disabled} onChange={() => setFormula(defaults)} />
        </fieldset>
        <Select label={T.rounding} className="w-48" value={rounding} disabled={disabled}
          options={ROUNDINGS.map((entry) => ({ value: entry, label: T[`rounding${entry}`] }))}
          onChange={(event) => onChange(withItemFormula(value, value.itemFormula, event.target.value as ScoreRounding))} />
      </div>
      {custom && !disabled
        ? <ItemFormulaBuilder key={rubric.taskType} formula={value.itemFormula ?? []} kit={kit} check={check} onChange={setFormula}>
          {layoutFormula(value.itemFormula ?? []) && <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{copy.previewTitle}</h3>
            <FormulaFraction blocks={value.itemFormula ?? []} fallback={copy.formulaIncomplete} variableText={kit.variableText} />
          </div>}
          {outcome}
        </ItemFormulaBuilder>
        : <>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{copy.formulaTitle}</h3>
            <FormulaFraction blocks={value.itemFormula ?? defaults} fallback={copy.formulaIncomplete} variableText={kit.variableText} />
          </div>
          {outcome}
        </>}
    </div>
    <ConfirmDialog open={resetting} title={copy.resetTitle} description={copy.resetBody} confirmLabel={copy.resetConfirm}
      cancelLabel={T.cancel} tone="danger" onClose={() => setResetting(false)}
      onConfirm={() => { setFormula(null); setResetting(false); }} />
  </section>;
};

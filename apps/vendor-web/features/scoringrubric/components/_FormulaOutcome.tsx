"use client";
import type { ReactElement } from "react";
import type { ItemFormulaCheckResponse, RubricTaskParameters } from "@pte/api-client";
import { fill } from "../../formulaBuilder/kit";
import type { TryInput } from "../itemFormula";
import type { NamedTrait } from "../itemFormulaKit";
import type { ItemFormulaText } from "../itemFormulaText";
import type { ItemCheck } from "../hooks/useItemFormulaChecks";
import { FormulaTryRun } from "./_FormulaTryRun";

interface FormulaOutcomeProps {
  traits: readonly NamedTrait[];
  value: RubricTaskParameters;
  check: ItemCheck | undefined;
  input: TryInput;
  copy: ItemFormulaText;
  onInput: (input: TryInput) => void;
}

const points = (value: number): string => String(Number(value.toFixed(2)));

/** A limit passed by less than two decimals show would read as not passed, so such a value is shown in full. */
const beyond = (value: number, limit: number): string =>
  Number(points(value)) === limit ? String(value) : points(value);

/** What the formula cannot be used for, in words. */
function problems(result: ItemFormulaCheckResponse | undefined, copy: ItemFormulaText): string[] {
  if (!result) return [];
  return result.violations.flatMap((violation) => {
    if (violation.code === "ITEM_FORMULA_DIVIDE_BY_ZERO") return [copy.divideByZero];
    const { minValue, maxValue } = result;
    return [
      ...(maxValue !== null && maxValue > 100 ? [fill(copy.aboveRange, { value: beyond(maxValue, 100) })] : []),
      ...(minValue !== null && minValue < 0 ? [fill(copy.belowRange, { value: beyond(minValue, 0) })] : []),
    ];
  });
}

/** Under the formula: what it cannot be used for, the range it gives and one answer worked out with it. */
export const FormulaOutcome = ({ traits, value, check, input, copy, onInput }: FormulaOutcomeProps): ReactElement => {
  const result = check?.result;
  const range = result && result.minValue !== null && result.maxValue !== null
    ? `${points(result.minValue)} – ${points(result.maxValue)}`
    : check?.checking ? copy.checking : "—";

  return (
    <div className="space-y-3">
      <div aria-live="polite" className="space-y-1 text-[12.5px] font-medium text-[var(--blush-action)]">
        {problems(result, copy).map((problem) => <p key={problem}>{problem}</p>)}
      </div>
      <p className="text-sm text-[var(--ink-primary)]">{copy.range}: <output data-formula-range>{range}</output></p>
      <FormulaTryRun traits={traits} value={value} check={check} input={input} copy={copy} onInput={onInput} />
    </div>
  );
};

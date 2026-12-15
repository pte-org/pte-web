import type { ReactElement } from "react";
import type { PublishedItemRule } from "@pte/api-client";
import { QuantityStepper } from "@pte/ui";
import type { AboutPteCopy } from "../constants/aboutPteCopy.en";
import { isGateTriggered, type LabSpec } from "../constants/labItems";
import { substitutedFormula } from "../utils/labRules";
import { LevelPicker } from "./_LevelPicker";

/** Controls with up to this many levels get one button per level; larger ranges (Read Aloud's word count) keep +/−. */
const MAX_PICKER_LEVEL = 6;

interface LabItemEditorProps {
  taskKey: string;
  spec: LabSpec;
  /** How the version in force scores this type; undefined for answer-key types and before it has arrived. */
  rule: PublishedItemRule | undefined;
  /** The item score, or "…" / "—" while there is none. */
  scoreText: string;
  values: readonly number[];
  onChange: (index: number, value: number) => void;
  copy: AboutPteCopy;
}

/** Controls for one sample item plus the item-score working, following the question type's real rule. */
export const LabItemEditor = ({ taskKey, spec, rule, scoreText, values, onChange, copy }: LabItemEditorProps): ReactElement => {
  const text = copy.simulation.lab;
  const label = (key: string): string => text.counters[key as keyof typeof text.counters] ?? key;
  const [first = 0, second = 0] = values;
  const traitWorking = rule ? `${substitutedFormula(spec, values, rule)} = ${scoreText}` : scoreText;
  const working = {
    traits: isGateTriggered(spec, values) ? text.gateHit : traitWorking,
    ratio: `${first} ÷ ${spec.controls[0].max} × 100 = ${scoreText}`,
    plusMinus: `max(${first} − ${second}, 0) ÷ ${spec.controls[0].max} × 100 = ${scoreText}`,
    single: `${first === 1 ? text.counters.correct : text.counters.incorrect} → ${scoreText}`,
  }[spec.rule];
  return (
    <div className="space-y-3 border-t border-[var(--shell-border)] bg-[var(--surface-subtle)] px-3 py-3">
      <p className="text-xs text-[var(--ink-secondary)]">
        {text.ruleHint[spec.rule]}
        {taskKey === "READ_ALOUD" && spec.rule === "traits" && text.ruleHint.readAloudNote}
      </p>
      <div className="space-y-2">
        {spec.controls.map((control, index) => (
          <div key={control.key} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <span className="text-sm text-[var(--ink-primary)]">
              {label(control.key)}
              <span className="ml-1 text-xs text-[var(--ink-muted)]">{`/ ${control.max}`}</span>
              {control.gate && <span className="ml-1 text-xs text-rose-600">{`(${copy.flow.gate})`}</span>}
            </span>
            {control.max <= MAX_PICKER_LEVEL ? (
              <LevelPicker label={label(control.key)} value={values[index]} max={control.max} onChange={(value) => onChange(index, value)} />
            ) : (
              <QuantityStepper
                value={values[index]}
                min={0}
                max={control.max}
                onChange={(value) => onChange(index, value)}
                displayMode="value"
              />
            )}
          </div>
        ))}
      </div>
      <p className="rounded-md bg-[var(--surface-card)] px-2 py-1 font-mono text-xs text-[var(--ink-primary)]">
        {`${copy.flow.itemFormula} = ${working}`}
      </p>
    </div>
  );
};

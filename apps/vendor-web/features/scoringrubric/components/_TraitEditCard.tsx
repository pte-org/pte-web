"use client";
import type { ReactElement, ReactNode } from "react";
import { Badge, Checkbox, SelectableCard } from "@pte/ui";
import type { RubricTaskParameters, RubricTraitDetailsResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";
import type { RubricEditText } from "../versionTypes";
import { levelsLookValid, topLevelOf, traitMatchesPearson, withTopLevel } from "../levelEditing";
import { IntegerInput } from "./_IntegerInput";
import { TraitIcon } from "./_TraitIcon";

interface TraitEditCardProps {
  trait: RubricTraitDetailsResponse;
  name: string;
  index: number;
  value: RubricTaskParameters;
  gated: boolean;
  /** Form: the top level is the highest score its word bands give, so it is shown, not typed. */
  topFromBands?: boolean;
  selected: boolean;
  disabled: boolean;
  text: RubricEditText;
  onSelect: () => void;
  onChange: (value: RubricTaskParameters) => void;
  /** Settings that belong to this trait only, such as the Form bands. */
  children?: ReactNode;
}

/**
 * One trait as its card on the detail screen, with the numbers editable in place: the top level (locked where the way
 * it is scored fixes it) and the gate. Picking the card opens its levels below.
 */
export const TraitEditCard = ({ trait, name, index, value, gated, topFromBands = false, selected, disabled, text: T, onSelect, onChange, children }: TraitEditCardProps): ReactElement => {
  const { minTopLevel: min, maxTopLevel: max } = RUBRIC_EDIT_CONFIG;
  const top = topLevelOf(trait, value);
  const edited = !traitMatchesPearson(trait, value);
  const invalid = !levelsLookValid(trait, value);
  return <SelectableCard toneIndex={index} icon={<TraitIcon traitKey={trait.key} />} title={name}
    subtitle={trait.key} selected={selected} onSelect={onSelect}
    badges={edited || invalid ? <>
      {edited && <Badge variant="warning">{T.levelEdited}</Badge>}
      {invalid && <Badge variant="danger">{T.levelsInvalid}</Badge>}
    </> : undefined}>
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="pt-2 text-[var(--ink-secondary)]">{T.topLevel}</span>
      {trait.scaleEditable && !topFromBands
        ? <IntegerInput label={`${name} · ${T.topLevel}`} value={top} min={min} max={max} disabled={disabled}
            invalidText={formatMessage(T.topLevelInvalid, { min, max })} onChange={(next) => onChange(withTopLevel(trait, value, next))} />
        : <span className="pt-2 font-mono text-[var(--ink-primary)]">{trait.perWord ? T.perWordScale : top}</span>}
    </div>
    {topFromBands && <p className="text-xs text-[var(--ink-muted)]">{T.topLevelFromBands}</p>}
    {!trait.scaleEditable && !topFromBands && <p className="text-xs text-[var(--ink-muted)]">{trait.perWord ? T.perWord : T.topLevelLocked}</p>}
    {gated && <Checkbox label={T.gate}
      helperText={value.gateEnabled[trait.key] ? T.gateHint.replace("{trait}", name) : `${T.gateHint.replace("{trait}", name)} ${T.gateWarning}`}
      checked={value.gateEnabled[trait.key]} disabled={disabled}
      onChange={(event) => onChange({ ...value, gateEnabled: { ...value.gateEnabled, [trait.key]: event.target.checked } })} />}
    {children}
  </SelectableCard>;
};

"use client";
import type { ReactElement } from "react";
import { Badge, Checkbox, SelectableCard } from "@pte/ui";
import type { RubricTaskParameters, RubricTraitDetailsResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";
import type { RubricEditText } from "../versionTypes";
import { levelsLookValid, topLevelOf, traitMatchesPearson, withTopLevel } from "../levelEditing";
import { IntegerInput } from "./_IntegerInput";
import { TraitIcon } from "./_TraitIcon";
import { TraitWeightInput } from "./_TraitWeightInput";

interface TraitEditCardProps {
  trait: RubricTraitDetailsResponse;
  name: string;
  index: number;
  value: RubricTaskParameters;
  gated: boolean;
  selected: boolean;
  disabled: boolean;
  text: RubricEditText;
  onSelect: () => void;
  onChange: (value: RubricTaskParameters) => void;
}

/**
 * One trait as its card on the detail screen, with the numbers editable in place: the top level (locked where the way
 * it is scored fixes it), the weight next to Pearson's, and the gate. Picking the card opens its levels below.
 */
export const TraitEditCard = ({ trait, name, index, value, gated, selected, disabled, text: T, onSelect, onChange }: TraitEditCardProps): ReactElement => {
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
      {trait.scaleEditable
        ? <IntegerInput label={`${name} · ${T.topLevel}`} value={top} min={min} max={max} disabled={disabled}
            invalidText={formatMessage(T.topLevelInvalid, { min, max })} onChange={(next) => onChange(withTopLevel(trait, value, next))} />
        : <span className="pt-2 font-mono text-[var(--ink-primary)]">{trait.perWord ? T.perWordScale : top}</span>}
    </div>
    {!trait.scaleEditable && <p className="text-xs text-[var(--ink-muted)]">{trait.perWord ? T.perWord : T.topLevelLocked}</p>}
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="pt-2 text-[var(--ink-secondary)]">{T.weight}
        <span className="block text-xs text-[var(--ink-muted)]">{T.pearsonShort}: {trait.defaultWeight ?? "—"}</span></span>
      <TraitWeightInput label={`${name} · ${T.weight}`} value={value.traitWeights[trait.key]} gated={gated} disabled={disabled} text={T}
        onChange={(weight) => onChange({ ...value, traitWeights: { ...value.traitWeights, [trait.key]: weight } })} />
    </div>
    {gated && <Checkbox label={T.gate}
      helperText={value.gateEnabled[trait.key] ? T.gateHint.replace("{trait}", name) : `${T.gateHint.replace("{trait}", name)} ${T.gateWarning}`}
      checked={value.gateEnabled[trait.key]} disabled={disabled}
      onChange={(event) => onChange({ ...value, gateEnabled: { ...value.gateEnabled, [trait.key]: event.target.checked } })} />}
  </SelectableCard>;
};

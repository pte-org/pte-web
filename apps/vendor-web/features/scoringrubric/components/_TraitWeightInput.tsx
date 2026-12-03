"use client";
import type { ReactElement } from "react";
import { formatMessage } from "../rubricView";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";
import type { RubricEditText } from "../versionTypes";
import { IntegerInput } from "./_IntegerInput";

interface TraitWeightInputProps {
  label: string;
  value: number;
  /** A gate trait cannot weigh 0: the gate would zero an item on a trait that no longer counts. */
  gated: boolean;
  disabled: boolean;
  text: RubricEditText;
  onChange: (weight: number) => void;
}

/** A typed weight within the allowed range. */
export const TraitWeightInput = ({ label, value, gated, disabled, text: T, onChange }: TraitWeightInputProps): ReactElement => {
  const min = gated ? RUBRIC_EDIT_CONFIG.minWeight + 1 : RUBRIC_EDIT_CONFIG.minWeight;
  const max = RUBRIC_EDIT_CONFIG.maxWeight;
  return <IntegerInput label={label} value={value} min={min} max={max} disabled={disabled}
    invalidText={formatMessage(T.weightInvalid, { min, max })} onChange={onChange} />;
};

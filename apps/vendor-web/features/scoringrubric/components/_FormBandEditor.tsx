"use client";
import type { ReactElement } from "react";
import type { RubricFormBandResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";
import type { RubricEditText } from "../versionTypes";
import { IntegerInput } from "./_IntegerInput";

interface FormBandEditorProps {
  bands: RubricFormBandResponse[];
  disabled: boolean;
  text: RubricEditText;
  onChange: (bands: RubricFormBandResponse[]) => void;
}

/**
 * The Form bands inside the Form card, one row each: the Form score a response earns when its word count falls in
 * the range. A count outside every range scores 0.
 */
export const FormBandEditor = ({ bands, disabled, text: T, onChange }: FormBandEditorProps): ReactElement => {
  const change = (index: number, field: keyof RubricFormBandResponse, value: number): void => {
    onChange(bands.map((band, position) => position === index ? { ...band, [field]: value } : band));
  };
  const wordsInvalid = formatMessage(T.wordsInvalid, { max: RUBRIC_EDIT_CONFIG.maxWords });
  const bandInvalid = formatMessage(T.wordsInvalid, { max: RUBRIC_EDIT_CONFIG.maxTopLevel });
  const noScore = !bands.some((band) => band.band > 0);
  return <fieldset disabled={disabled} className="space-y-2 border-t border-[var(--shell-border)] pt-3 text-sm">
    <legend className="pt-3 font-medium text-[var(--ink-primary)]">{T.bandsTitle}</legend>
    <div className="grid grid-cols-3 gap-2 text-xs text-[var(--ink-secondary)]">
      <span>{T.band}</span><span>{T.min}</span><span>{T.max}</span>
    </div>
    {bands.map((band, index) => {
      const rangeError = band.minWords > band.maxWords ? T.wordsRange : undefined;
      const row = `${T.bandsTitle} ${index + 1}`;
      return <div key={index} className="grid grid-cols-3 items-start gap-2">
        <IntegerInput className="w-full" label={`${row} · ${T.band}`} value={band.band} min={0} max={RUBRIC_EDIT_CONFIG.maxTopLevel}
          disabled={disabled} invalidText={bandInvalid} onChange={(value) => change(index, "band", value)} />
        <IntegerInput className="w-full" label={`${row} · ${T.min}`} value={band.minWords} min={0}
          max={RUBRIC_EDIT_CONFIG.maxWords} disabled={disabled} invalidText={wordsInvalid} error={rangeError}
          onChange={(value) => change(index, "minWords", value)} />
        <IntegerInput className="w-full" label={`${row} · ${T.max}`} value={band.maxWords} min={0}
          max={RUBRIC_EDIT_CONFIG.maxWords} disabled={disabled} invalidText={wordsInvalid} error={rangeError}
          onChange={(value) => change(index, "maxWords", value)} />
      </div>;
    })}
    {noScore && <p className="text-xs text-[var(--blush-action)]">{T.bandNoScore}</p>}
  </fieldset>;
};

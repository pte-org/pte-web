"use client";
import { useState, type ReactElement } from "react";
import { Input } from "@pte/ui";

interface IntegerInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  /** Shown while what is typed is not a whole number in range. */
  invalidText: string;
  /** An outside rule (such as ascending thresholds) the value breaks. */
  error?: string;
  className?: string;
  /** The reason on the same line, after the box (where there is room), instead of under it. */
  messageBeside?: boolean;
  /** The label shown above the box in sentence case, instead of being only read out by screen readers. */
  showLabel?: boolean;
  /** How many decimals may be typed; whole numbers only when left out. */
  decimals?: number;
  onChange: (value: number) => void;
}

/**
 * A typed whole number (or one with up to {@code decimals} decimals). What the admin types is kept as typed while it
 * is not valid, with the reason shown, and only a number in range reaches the draft.
 */
export const IntegerInput = ({ label, value, min, max, disabled, invalidText, error, className, messageBeside, showLabel, decimals = 0, onChange }: IntegerInputProps): ReactElement => {
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? (Number.isFinite(value) ? String(value) : "");
  const inRange = (text: string): boolean => {
    const parsed = Number(text);
    const shaped = decimals > 0
      ? new RegExp(`^-?\\d+(\\.\\d{1,${decimals}})?$`).test(text.trim())
      : text.trim() !== "" && Number.isInteger(parsed);
    return shaped && parsed >= min && parsed <= max;
  };
  return <div className={className ?? (messageBeside ? "min-w-0" : "w-24 shrink-0")}>
    <Input type="number" messagePlacement={messageBeside ? "end" : undefined} className={messageBeside ? "w-14" : undefined} inputMode={decimals > 0 ? "decimal" : "numeric"} min={min} max={max} step={decimals > 0 ? 10 ** -decimals : 1}
      label={showLabel ? label : undefined} plainLabel={showLabel} aria-label={showLabel ? undefined : label} value={shown} disabled={disabled}
      error={inRange(shown) ? error : invalidText}
      onChange={(event) => {
        const next = event.target.value;
        const ok = inRange(next);
        setTyped(ok ? null : next);
        if (ok) onChange(Number(next));
      }}
      onBlur={() => setTyped(null)} />
  </div>;
};

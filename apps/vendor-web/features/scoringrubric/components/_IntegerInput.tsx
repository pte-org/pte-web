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
  onChange: (value: number) => void;
}

/**
 * A typed whole number. What the admin types is kept as typed while it is not valid, with the reason shown, and only
 * a whole number in range reaches the draft.
 */
export const IntegerInput = ({ label, value, min, max, disabled, invalidText, error, className, messageBeside, onChange }: IntegerInputProps): ReactElement => {
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? (Number.isFinite(value) ? String(value) : "");
  const inRange = (text: string): boolean => {
    const parsed = Number(text);
    return text.trim() !== "" && Number.isInteger(parsed) && parsed >= min && parsed <= max;
  };
  return <div className={className ?? (messageBeside ? "min-w-0" : "w-24 shrink-0")}>
    <Input type="number" messagePlacement={messageBeside ? "end" : undefined} className={messageBeside ? "w-14" : undefined} inputMode="numeric" min={min} max={max} step={1} aria-label={label} value={shown} disabled={disabled}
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

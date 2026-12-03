"use client";

import type { ReactElement } from "react";

interface QuestionSwitchRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** A labelled on/off switch, the same switch the question list uses, for the settings of a question. */
export const QuestionSwitchRow = ({ label, checked, onChange }: QuestionSwitchRowProps): ReactElement => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-sm text-[var(--ink-primary)]">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? "bg-[var(--mint-action)]" : "bg-[var(--control-border)]"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  </div>
);

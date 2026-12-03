"use client";

import { useMemo, type ReactElement } from "react";
import { Select, cn, useLocale } from "@pte/ui";
import type { PublicApplicationQuestion } from "@pte/api-client";
import type { RegistrationText } from "../constants";
import { usesChips } from "../registrationLayout";

interface RegistrationChoiceProps {
  id: string;
  text: RegistrationText;
  question: PublicApplicationQuestion;
  label: string;
  optionalHint?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

/**
 * A single-choice question: a few options as buttons to pick from, or a drop-down list when there are many. The
 * buttons are real radio inputs, so arrow keys, focus and screen readers behave as for any radio group.
 */
export const RegistrationChoice = ({
  id,
  text,
  question,
  label,
  optionalHint,
  value,
  error,
  onChange,
}: RegistrationChoiceProps): ReactElement => {
  const { locale } = useLocale();
  const options = useMemo(
    () =>
      question.options.map((option) => ({
        value: option.value,
        label: locale === "vi" ? option.labelVi : option.labelEn,
      })),
    [question.options, locale],
  );

  if (!usesChips(question)) {
    return (
      <Select
        id={id}
        plainLabel
        label={label}
        labelHint={optionalHint}
        placeholder={text.choosePlaceholder}
        options={options}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        error={error}
        required={question.required}
      />
    );
  }

  return (
    <fieldset className="flex flex-col gap-2" aria-required={question.required} aria-invalid={error ? true : undefined}>
      <legend className="mb-1 text-sm font-medium text-[var(--ink-primary)]">
        {label}
        {question.required && (
          <span aria-hidden="true" className="ml-1 text-[var(--blush-action)]">
            *
          </span>
        )}
        {optionalHint && (
          <span className="ml-1.5 text-xs font-normal text-[var(--ink-muted)]">{optionalHint}</span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border border-slate-300 bg-white px-4 text-sm text-slate-700 transition-colors",
                "hover:border-slate-400 peer-checked:border-action peer-checked:bg-action peer-checked:text-white",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-action/40",
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {error && <span className="text-xs text-[var(--blush-action)]">{error}</span>}
    </fieldset>
  );
};

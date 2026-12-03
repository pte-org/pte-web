"use client";

import type { ReactElement } from "react";
import { Button, Input } from "@pte/ui";
import type { ApplicationQuestionsText } from "../applicationQuestionsCopy";
import {
  OPTIONS_MAX,
  OPTION_LABEL_MAX,
  emptyOptionDraft,
  type OptionDraft,
  type QuestionErrorKey,
} from "../applicationQuestionForm";

interface OptionsEditorProps {
  text: ApplicationQuestionsText;
  options: readonly OptionDraft[];
  error?: QuestionErrorKey;
  onChange: (options: OptionDraft[]) => void;
}

const swap = (options: readonly OptionDraft[], from: number, to: number): OptionDraft[] => {
  const next = [...options];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};

/** The choices of a single-choice question: a label in each language per row, reorderable and removable. */
export const ApplicationQuestionOptionsEditor = ({ text, options, error, onChange }: OptionsEditorProps): ReactElement => {
  const edit = (index: number, change: Partial<OptionDraft>): void =>
    onChange(options.map((option, position) => (position === index ? { ...option, ...change } : option)));

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-[var(--ink-primary)]">{text.OPTIONS_TITLE}</legend>
      <p className="text-xs text-[var(--ink-muted)]">{text.OPTIONS_HINT}</p>
      <ul className="space-y-3">
        {options.map((option, index) => (
          <li key={option.value ?? `new-${index}`} className="rounded-lg border border-[var(--shell-border)] p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                id={`option-vi-${index}`}
                plainLabel
                label={text.OPTION_VI}
                value={option.labelVi}
                maxLength={OPTION_LABEL_MAX}
                onChange={(event) => edit(index, { labelVi: event.target.value })}
              />
              <Input
                id={`option-en-${index}`}
                plainLabel
                label={text.OPTION_EN}
                value={option.labelEn}
                maxLength={OPTION_LABEL_MAX}
                onChange={(event) => edit(index, { labelEn: event.target.value })}
              />
            </div>
            <div className="mt-2 flex justify-end gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                aria-label={text.MOVE_OPTION_UP}
                disabled={index === 0}
                onClick={() => onChange(swap(options, index, index - 1))}
              >
                ↑
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                aria-label={text.MOVE_OPTION_DOWN}
                disabled={index === options.length - 1}
                onClick={() => onChange(swap(options, index, index + 1))}
              >
                ↓
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                aria-label={text.REMOVE_OPTION}
                onClick={() => onChange(options.filter((_, position) => position !== index))}
              >
                ✕
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {error && <p className="text-xs text-[var(--blush-action)]">{text[error]}</p>}
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={options.length >= OPTIONS_MAX}
        onClick={() => onChange([...options, emptyOptionDraft()])}
      >
        {text.ADD_OPTION}
      </Button>
    </fieldset>
  );
};

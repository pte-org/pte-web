"use client";
import type { ReactElement } from "react";
import { Badge, Button, Checkbox, Select, useLocale } from "@pte/ui";
import type { ObjectiveRuleField, RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import type { RubricEditText } from "../versionTypes";
import { exampleScore, isDefaultPolicy, policyOf, withPolicy, type ObjectivePolicy } from "../objectiveRule";
import { IntegerInput } from "./_IntegerInput";
import { RubricSection } from "./_RubricSection";
import { OBJECTIVE_FULL_SCORE } from "../versionConstants";

interface ObjectiveRuleEditorProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  onChange: (value: RubricTaskParameters) => void;
}

type NumberField = "wrongPenalty" | "rightScore" | "wrongScore";
const NUMBER_FIELDS: readonly ObjectiveRuleField[] = ["wrongPenalty", "rightScore", "wrongScore"];
const isNumberField = (field: ObjectiveRuleField): field is NumberField => NUMBER_FIELDS.includes(field);
const CHOICES: Readonly<Record<Exclude<ObjectiveRuleField, NumberField | "caseSensitive">, readonly string[]>> = {
  credit: ["PARTIAL", "ALL_OR_NOTHING"],
  orderUnit: ["ADJACENT_PAIRS", "POSITIONS", "ALL_OR_NOTHING"],
  wordOrder: ["IN_ORDER", "ANY_ORDER"],
};

/** Copy lookup for the keys built from a field and its value (e.g. `creditPARTIAL`). */
const word = (text: RubricEditText, key: string): string => (text as Readonly<Record<string, string | undefined>>)[key] ?? key;

/**
 * An answer-key task type's rule in the version editor: only the choices its family has (the API says which), a
 * worked example recomputed from the current choices, and the rule as the server describes the saved version.
 */
export const ObjectiveRuleEditor = ({ rubric, value, disabled, text: T, onChange }: ObjectiveRuleEditorProps): ReactElement | null => {
  const { locale } = useLocale();
  const rule = rubric.objectiveRule;
  if (!rule) return null;
  const policy = policyOf(value);
  const fields = rule.editableFields ?? [];
  const max = rule.maxWrongPenalty ?? 0;
  const set = (changed: Partial<ObjectivePolicy>): void => onChange(withPolicy(value, { ...policy, ...changed }));
  const saved = locale === "vi" ? rule.descriptionVi : rule.descriptionEn ?? rule.descriptionVi;
  const badge = isDefaultPolicy(value) ? undefined : <Badge variant="warning">{T.levelEdited}</Badge>;
  return <RubricSection title={T.objectiveRule} badge={badge}>
    <div className="grid gap-4 md:grid-cols-2">
      {fields.map((field) => {
        if (isNumberField(field)) {
          const key = field;
          const limit = key === "wrongPenalty" ? max : OBJECTIVE_FULL_SCORE;
          const wrongAbove = key === "wrongScore" && policy.wrongScore > policy.rightScore ? T.wrongAboveRight : undefined;
          return <label key={field} className="flex items-start gap-3 text-sm">
            <span className="pt-2 text-[var(--ink-secondary)]">{word(T, `field${field}`)}</span>
            <IntegerInput label={word(T, `field${field}`)} value={policy[key]} min={0} max={limit} error={wrongAbove}
              disabled={disabled || (key === "wrongPenalty" && policy.credit === "ALL_OR_NOTHING")}
              invalidText={formatMessage(key === "wrongPenalty" ? T.penaltyInvalid : T.scoreInvalid, { max: limit })}
              onChange={(next) => set({ [key]: next })} />
          </label>;
        }
        if (field === "caseSensitive") {
          return <Checkbox key={field} label={T.fieldcaseSensitive} checked={policy.caseSensitive} disabled={disabled}
            onChange={(event) => set({ caseSensitive: event.target.checked })} />;
        }
        return <Select key={field} label={word(T, `field${field}`)} value={String(policy[field])} disabled={disabled}
          options={CHOICES[field].map((option) => ({ value: option, label: word(T, `${field}${option}`) }))}
          // The options are exactly this field's values (CHOICES), so the picked value is one of its union members.
          onChange={(event) => set({ [field]: event.target.value } as Partial<ObjectivePolicy>)} />;
      })}
    </div>
    <div className="space-y-1 rounded-lg bg-[var(--surface-subtle)] p-3 text-sm">
      <p className="font-medium text-[var(--ink-primary)]">{T.objectiveExample}</p>
      <p className="text-[var(--ink-secondary)]">
        {formatMessage(word(T, `example${rule.code}`), { score: exampleScore(rule.code, policy), wrong: policy.wrongScore })}
      </p>
    </div>
    <div className="space-y-1 text-sm">
      <p className="font-medium text-[var(--ink-primary)]">{T.objectiveSaved}</p>
      <p className="text-[var(--ink-secondary)]">{saved}</p>
      <p className="text-xs text-[var(--ink-muted)]">{T.objectiveSavedHint}</p>
    </div>
    {!isDefaultPolicy(value) && <Button type="button" size="sm" variant="secondary" disabled={disabled}
      onClick={() => onChange(withPolicy(value, null))}>{T.objectiveRestore}</Button>}
  </RubricSection>;
};

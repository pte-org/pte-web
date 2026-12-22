"use client";
import type { ReactElement } from "react";
import { Badge, Button, Checkbox, Select, useLocale } from "@pte/ui";
import type { ObjectiveRuleField, RubricTaskParameters, TaskTypeRubricResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import type { RubricEditText } from "../versionTypes";
import { choicePointsTooHigh, exampleScore, isDefaultPolicy, policyOf, withPolicy, type ObjectivePolicy } from "../objectiveRule";
import { IntegerInput } from "./_IntegerInput";
import { RubricSection } from "./_RubricSection";
import { OBJECTIVE_FULL_SCORE, OBJECTIVE_POINT_DECIMALS } from "../versionConstants";

interface ObjectiveRuleEditorProps {
  rubric: TaskTypeRubricResponse;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  onChange: (value: RubricTaskParameters) => void;
}

type NumberField = "rightPoints" | "wrongPoints" | "rightScore" | "wrongScore";
const NUMBER_FIELDS: readonly ObjectiveRuleField[] = ["rightPoints", "wrongPoints", "rightScore", "wrongScore"];
const POINT_FIELDS: readonly ObjectiveRuleField[] = ["rightPoints", "wrongPoints"];
const isNumberField = (field: ObjectiveRuleField): field is NumberField => NUMBER_FIELDS.includes(field);
const CHOICES: Readonly<Record<Exclude<ObjectiveRuleField, NumberField | "caseSensitive">, readonly string[]>> = {
  credit: ["PARTIAL", "ALL_OR_NOTHING"],
  wordOrder: ["IN_ORDER", "ANY_ORDER"],
  rounding: ["HALF_UP", "HALF_DOWN"],
};

/** The points' boxes are named after the family's unit: a choice, a word to find, a pair, a gap, a written word. */
const POINTS_LABEL_SUFFIX: Readonly<Record<string, string>> = {
  WORD_CHOICES: "Words", ORDER: "Pairs", GAPS: "Gaps", TYPED_GAPS: "Gaps", DICTATION: "Dictation",
};

/** A points box that does not apply: greyed like a locked select (its frame is the div around the input). */
const UNUSED_BOX = "min-w-0 [&_div:has(>input)]:cursor-not-allowed [&_div:has(>input)]:bg-[var(--surface-subtle)]"
  + " [&_input]:cursor-not-allowed [&_input]:text-[var(--ink-muted)]";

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
  const set = (changed: Partial<ObjectivePolicy>): void => onChange(withPolicy(value, { ...policy, ...changed }));
  const saved = locale === "vi" ? rule.descriptionVi : rule.descriptionEn ?? rule.descriptionVi;
  const badge = isDefaultPolicy(value) ? undefined : <Badge variant="warning">{T.levelEdited}</Badge>;
  // Only a fully right answer scores 100 or 0, so there is nothing to round.
  const unusedRounding = policy.credit === "ALL_OR_NOTHING";
  return <RubricSection title={T.objectiveRule} badge={badge}>
    {/* The rounding stands apart at the top right, where the item formula tab of the other task types keeps it. */}
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="grid min-w-0 flex-1 gap-4 md:grid-cols-2">
        {fields.filter((field) => field !== "rounding").map((field) => {
          if (isNumberField(field)) {
            const key = field;
            const points = POINT_FIELDS.includes(key);
            const label = word(T, `field${field}${points ? POINTS_LABEL_SUFFIX[rule.code] ?? "" : ""}`);
            const error = key === "wrongScore" && policy.wrongScore > policy.rightScore ? T.wrongAboveRight
              : key === "rightPoints" && choicePointsTooHigh(policy)
                ? formatMessage(T.pointsAboveFull, { value: String(policy.rightPoints) }) : undefined;
            // Only a fully right answer scores: the points do not apply, so their boxes are locked and greyed.
            const unused = points && policy.credit === "ALL_OR_NOTHING";
            // A unit's points are free (decimals, no upper box limit): a right one above 100 is flagged, not refused.
            return <IntegerInput key={field} showLabel className={unused ? UNUSED_BOX : "min-w-0"} label={label} value={policy[key]}
              min={0} max={points ? Number.MAX_SAFE_INTEGER : OBJECTIVE_FULL_SCORE} error={error}
              decimals={points ? OBJECTIVE_POINT_DECIMALS : 0}
              disabled={disabled || unused}
              invalidText={points ? formatMessage(T.pointsInvalid, { decimals: OBJECTIVE_POINT_DECIMALS })
                : formatMessage(T.scoreInvalid, { max: OBJECTIVE_FULL_SCORE })}
              onChange={(next) => set({ [key]: next })} />;
          }
          if (field === "caseSensitive") {
            // Level with the boxes beside it: the cell's foot, at the height of a box.
            return <div key={field} className="flex min-h-10 items-center md:self-end">
              <Checkbox label={T.fieldcaseSensitive} checked={policy.caseSensitive} disabled={disabled}
                onChange={(event) => set({ caseSensitive: event.target.checked })} />
            </div>;
          }
          return <Select key={field} plainLabel label={word(T, `field${field}`)} value={String(policy[field])}
            disabled={disabled}
            options={CHOICES[field].map((option) => ({ value: option, label: word(T, `${field}${option}`) }))}
            // The options are exactly this field's values (CHOICES), so the picked value is one of its union members.
            onChange={(event) => set({ [field]: event.target.value } as Partial<ObjectivePolicy>)} />;
        })}
      </div>
      {fields.includes("rounding") && <Select label={T.rounding} className="w-48" value={policy.rounding}
        disabled={disabled || unusedRounding}
        options={CHOICES.rounding.map((option) => ({ value: option, label: word(T, `rounding${option}`) }))}
        onChange={(event) => set({ rounding: event.target.value as ObjectivePolicy["rounding"] })} />}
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

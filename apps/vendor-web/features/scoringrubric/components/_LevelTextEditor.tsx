"use client";
import type { ReactElement } from "react";
import { Badge, Button, Textarea, levelDotClass } from "@pte/ui";
import type { RubricTaskParameters, RubricTraitDetailsResponse } from "@pte/api-client";
import { formatMessage } from "../rubricView";
import { RUBRIC_EDIT_CONFIG } from "../versionConstants";
import type { RubricEditText } from "../versionTypes";
import {
  hasThresholds, levelState, levelTextValid, levelTextsOf, levelThresholdsOf, pearsonTextsOf, restoreTrait,
  thresholdsValid, traitMatchesPearson, withLevelText, withThreshold,
} from "../levelEditing";
import { IntegerInput } from "./_IntegerInput";

interface LevelTextEditorProps {
  trait: RubricTraitDetailsResponse;
  traitName: string;
  value: RubricTaskParameters;
  disabled: boolean;
  text: RubricEditText;
  onChange: (value: RubricTaskParameters) => void;
}

/**
 * The levels of the picked trait from the top down, each with its text to edit, its threshold when a formula bands
 * the trait, and a mark when it differs from the Score Guide. A level the Score Guide does not have starts empty.
 */
export const LevelTextEditor = ({ trait, traitName, value, disabled, text: T, onChange }: LevelTextEditorProps): ReactElement => {
  const texts = levelTextsOf(trait, value);
  const thresholds = levelThresholdsOf(trait, value);
  const banded = hasThresholds(trait);
  const thresholdError = banded && !thresholdsValid(thresholds) ? T.thresholdInvalid : undefined;
  const thresholdLabel = trait.thresholdKind === "AZURE_SCORE" ? T.thresholdAZURE_SCORE : T.thresholdSEQUENCE_PERCENT;
  const top = texts.length - 1;
  const levels = texts.map((levelText, level) => ({ level, levelText })).reverse();
  return <section className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)]">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--shell-border)] px-5 py-3">
      <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{formatMessage(T.levelsEdit, { trait: traitName })}</h3>
      {!traitMatchesPearson(trait, value) && <Button type="button" size="sm" variant="secondary" disabled={disabled}
        onClick={() => onChange(restoreTrait(trait, value))}>{T.traitRestore}</Button>}
    </header>
    <ol className="max-h-[60vh] divide-y divide-[var(--shell-border)] overflow-y-auto">{levels.map(({ level, levelText }) => {
      const state = levelState(trait, value, level);
      return <li key={level} className="space-y-2 px-5 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 font-semibold text-[var(--ink-primary)]">
            <span className={`h-2.5 w-2.5 rounded-full ${levelDotClass(level, top)}`} aria-hidden="true" />
            {level}
          </span>
          {state === "edited" && <Badge variant="warning">{T.levelEdited}</Badge>}
          {state === "new" && <Badge variant="info">{T.levelNew}</Badge>}
          {banded && level > 0 && <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <span>{thresholdLabel}</span>
            <IntegerInput label={`${traitName} · ${level} · ${thresholdLabel}`} value={thresholds[level - 1]} min={0}
              max={RUBRIC_EDIT_CONFIG.maxThreshold} disabled={disabled} error={thresholdError} invalidText={T.thresholdInvalid} messageBeside
              onChange={(threshold) => onChange(withThreshold(trait, value, level, threshold))} />
          </div>}
          {state === "edited" && <Button type="button" size="sm" variant="ghost" disabled={disabled}
            onClick={() => onChange(withLevelText(trait, value, level, pearsonTextsOf(trait)[level]))}>{T.levelRestore}</Button>}
        </div>
        <Textarea aria-label={`${traitName} · ${level}`} rows={2} value={levelText} disabled={disabled}
          placeholder={T.levelPlaceholder} maxLength={RUBRIC_EDIT_CONFIG.maxLevelText}
          error={levelTextValid(levelText) ? undefined : formatMessage(T.levelTextInvalid, { max: RUBRIC_EDIT_CONFIG.maxLevelText })}
          onChange={(event) => onChange(withLevelText(trait, value, level, event.target.value))} />
      </li>;
    })}</ol>
  </section>;
};

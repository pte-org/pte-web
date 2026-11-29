"use client";

import type { ReactElement } from "react";
import { InfoPanel, Input } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT } from "../constants";
import { isInvalidPartMinutes, type PartTimesDraft } from "../partTimes";

interface TemplatePartTimesPanelProps {
  value: PartTimesDraft;
  onChange: (next: PartTimesDraft) => void;
}

/** The whole-part times of Reading and Listening, in minutes; the exam counts each part down from these. */
export const TemplatePartTimesPanel = ({ value, onChange }: TemplatePartTimesPanelProps): ReactElement => {
  const T = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const errorOf = (minutes: string): string | undefined =>
    isInvalidPartMinutes(minutes) ? T.PART_TIME_ERROR : undefined;

  return (
    <InfoPanel title={T.PART_TIMES_TITLE} defaultOpen>
      <p className="text-xs text-[var(--ink-muted)]">{T.PART_TIMES_HINT}</p>
      <Input
        id="score-template-reading-minutes"
        type="number"
        min={1}
        step="0.5"
        inputMode="decimal"
        label={T.PART_TIME_READING}
        error={errorOf(value.readingMinutes)}
        value={value.readingMinutes}
        onChange={(event) => onChange({ ...value, readingMinutes: event.target.value })}
      />
      <Input
        id="score-template-listening-minutes"
        type="number"
        min={1}
        step="0.5"
        inputMode="decimal"
        label={T.PART_TIME_LISTENING}
        error={errorOf(value.listeningMinutes)}
        value={value.listeningMinutes}
        onChange={(event) => onChange({ ...value, listeningMinutes: event.target.value })}
      />
    </InfoPanel>
  );
};

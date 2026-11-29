"use client";

import type { ReactElement } from "react";
import { InfoPanel, Input } from "@pte/ui";
import { useEditorText } from "../hooks/useTemplateText";
import { isInvalidPartMinutes, type PartTimesDraft } from "../utils/partTimes";

interface HostPartTimesPanelProps {
  value: PartTimesDraft;
  editable: boolean;
  onChange: (next: PartTimesDraft) => void;
}

/** The whole-part times of Reading and Listening, in minutes; the exam counts each part down from these. */
export const HostPartTimesPanel = ({ value, editable, onChange }: HostPartTimesPanelProps): ReactElement => {
  const text = useEditorText();
  const errorOf = (minutes: string): string | undefined =>
    isInvalidPartMinutes(minutes) ? text.PART_TIME_ERROR : undefined;

  return (
    <InfoPanel title={text.PART_TIMES_TITLE} defaultOpen>
      <p className="text-xs text-[var(--ink-muted)]">{text.PART_TIMES_HINT}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          id="host-template-reading-minutes"
          type="number"
          min={1}
          step="0.5"
          inputMode="decimal"
          label={text.PART_TIME_READING}
          disabled={!editable}
          error={errorOf(value.readingMinutes)}
          value={value.readingMinutes}
          onChange={(event) => onChange({ ...value, readingMinutes: event.target.value })}
        />
        <Input
          id="host-template-listening-minutes"
          type="number"
          min={1}
          step="0.5"
          inputMode="decimal"
          label={text.PART_TIME_LISTENING}
          disabled={!editable}
          error={errorOf(value.listeningMinutes)}
          value={value.listeningMinutes}
          onChange={(event) => onChange({ ...value, listeningMinutes: event.target.value })}
        />
      </div>
    </InfoPanel>
  );
};

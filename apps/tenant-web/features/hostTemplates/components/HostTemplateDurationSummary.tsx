"use client";

import type { ReactElement } from "react";
import type { PartTimeFeasibilityResponse } from "@pte/api-client";
import { DurationSummary, TableNumberInput, type DurationPart } from "@pte/ui";
import { useEditorText } from "../hooks/useTemplateText";
import { isInvalidPartMinutes, toPartSeconds, type PartTimesDraft } from "../utils/partTimes";

interface HostTemplateDurationSummaryProps {
  parts: readonly PartTimeFeasibilityResponse[] | undefined;
  totalMaxSeconds: number | null | undefined;
  /** The Reading and Listening times being edited; left out, the panel only shows the saved plan. */
  partTimes?: PartTimesDraft;
  onPartTimesChange?: (next: PartTimesDraft) => void;
}

const DRAFT_FIELD = { READING: "readingMinutes", LISTENING: "listeningMinutes" } as const;

/**
 * The exam's time, part by part: Speaking & Writing planned from its task types against its window, Reading and
 * Listening as the whole-part times, which the centre sets right here.
 */
export const HostTemplateDurationSummary = ({
  parts,
  totalMaxSeconds,
  partTimes,
  onPartTimesChange,
}: HostTemplateDurationSummaryProps): ReactElement | null => {
  const text = useEditorText();
  const labels = {
    SPEAKING_WRITING: text.PART_SPEAKING_WRITING,
    READING: text.PART_READING,
    LISTENING: text.PART_LISTENING,
  } as const;

  const toPart = (part: PartTimeFeasibilityResponse): DurationPart => {
    const label = labels[part.part];
    const base = {
      id: part.part,
      label,
      minSeconds: part.minSeconds,
      maxSeconds: part.maxSeconds,
      frameMinSeconds: part.frameMinSeconds,
      frameMaxSeconds: part.frameMaxSeconds,
      fits: part.canFitFrame,
    };
    if (part.part === "SPEAKING_WRITING" || !partTimes || !onPartTimesChange) return base;
    const field = DRAFT_FIELD[part.part];
    const minutes = partTimes[field];
    const seconds = toPartSeconds(minutes) ?? 0;
    return {
      ...base,
      minSeconds: seconds,
      maxSeconds: seconds,
      frameMinSeconds: null,
      frameMaxSeconds: null,
      fits: null,
      editor: (
        <TableNumberInput
          aria-label={label}
          width="md"
          min={1}
          step="0.5"
          aria-invalid={isInvalidPartMinutes(minutes)}
          value={minutes}
          onChange={(event) => onPartTimesChange({ ...partTimes, [field]: event.target.value })}
        />
      ),
    };
  };

  return (
    <DurationSummary
      title={text.EXAM_DURATION_TITLE}
      description={partTimes ? text.PART_TIMES_HINT : undefined}
      parts={parts?.map(toPart)}
      ceilingSeconds={totalMaxSeconds}
      copy={{
        minutesShort: text.MINUTES_SHORT,
        window: text.DURATION_WINDOW,
        fits: text.DURATION_FITS,
        noFit: text.DURATION_NO_FIT,
        ceiling: text.DURATION_CEILING,
        total: text.DURATION_TOTAL,
      }}
    />
  );
};

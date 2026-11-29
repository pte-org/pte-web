"use client";

import type { ReactElement } from "react";
import type { PartTimeFeasibilityResponse } from "@pte/api-client";
import { DurationSummary, TableNumberInput, type DurationPart } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT } from "../constants";
import { isInvalidPartMinutes, toPartSeconds, type PartTimesDraft } from "../partTimes";

interface TemplateDurationSummaryProps {
  parts: readonly PartTimeFeasibilityResponse[] | undefined;
  /** Ceiling of the whole test in seconds; null without a time frame. */
  totalMaxSeconds: number | null | undefined;
  /** The Reading and Listening times being edited; left out, the panel only shows the saved plan. */
  partTimes?: PartTimesDraft;
  onPartTimesChange?: (next: PartTimesDraft) => void;
}

const PART_LABELS = {
  SPEAKING_WRITING: "PART_SPEAKING_WRITING",
  READING: "PART_READING",
  LISTENING: "PART_LISTENING",
} as const;

const DRAFT_FIELD = { READING: "readingMinutes", LISTENING: "listeningMinutes" } as const;

/**
 * The exam's time, part by part: Speaking & Writing planned from its task types against its window, Reading and
 * Listening as the whole-part times, which the editor sets right here.
 */
export const TemplateDurationSummary = ({
  parts,
  totalMaxSeconds,
  partTimes,
  onPartTimesChange,
}: TemplateDurationSummaryProps): ReactElement | null => {
  const T = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);

  const toPart = (part: PartTimeFeasibilityResponse): DurationPart => {
    const label = T[PART_LABELS[part.part]];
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
      title={T.EXAM_DURATION_TITLE}
      description={partTimes ? T.PART_TIMES_HINT : undefined}
      parts={parts?.map(toPart)}
      ceilingSeconds={totalMaxSeconds}
      copy={{
        minutesShort: T.MINUTES_SHORT,
        window: T.DURATION_WINDOW,
        fits: T.DURATION_FITS,
        noFit: T.DURATION_NO_FIT,
        ceiling: T.DURATION_CEILING,
        noFrame: T.DURATION_NO_FRAME,
      }}
    />
  );
};

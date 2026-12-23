"use client";
import type { ReactElement } from "react";
import type { ExaminerWorkText } from "../constants";
import { openIssuesTooltip } from "../utils/questionIssues";

interface OpenIssuesChipProps {
  text: ExaminerWorkText;
  /** 1-based question numbers whose issue is still open, ascending. */
  numbers: readonly number[];
  onJump: () => void;
}

/**
 * Orange chip beside the attempt status while any question waits for the host. It stands in for the "cannot finalize"
 * notice: the tooltip names the questions, and a click jumps to the first one.
 */
export const OpenIssuesChip = ({ text, numbers, onJump }: OpenIssuesChipProps): ReactElement | null => {
  if (numbers.length === 0) return null;
  const tooltip = openIssuesTooltip(text, numbers);
  return (
    <button type="button" onClick={onJump} title={tooltip} aria-label={tooltip}
      className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700 hover:bg-orange-100">
      <span aria-hidden="true">⚠</span>
      {text.OPEN_ISSUES_CHIP.replace("{count}", String(numbers.length))}
    </button>
  );
};

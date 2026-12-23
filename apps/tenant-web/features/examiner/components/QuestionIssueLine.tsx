"use client";
import type { ReactElement } from "react";
import type { ExaminerGradingIssueResponse } from "@pte/api-client";
import { useLocale } from "@pte/ui";
import { useExaminerIssueOptions, useExaminerWorkText } from "../hooks/useExaminerWorkText";
import { formatIssueTime } from "../utils/questionIssues";

interface QuestionIssueLineProps {
  /** The newest issue of the question on screen; withdrawn issues never reach here. */
  issue: ExaminerGradingIssueResponse;
  onWithdraw: () => void;
}

/**
 * One line at the top of the examiner's marking panel: "waiting for the host" while the issue is open (the score is
 * locked), or the host's guidance once resolved. "Details" opens the full issue in a small popover.
 */
export const QuestionIssueLine = ({ issue, onWithdraw }: QuestionIssueLineProps): ReactElement => {
  const T = useExaminerWorkText();
  const { locale } = useLocale();
  const typeLabel = useExaminerIssueOptions().find((option) => option.value === issue.type)?.label ?? issue.type;
  const open = issue.status === "OPEN";
  return (
    <div role="status" className={open
      ? "mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-800"
      : "mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"}>
      <span aria-hidden="true">{open ? "🔒" : "✓"}</span>
      {open ? <span className="font-medium">{T.ISSUE_PENDING_LINE}</span> : <span className="min-w-0 flex-1 truncate">
        <span className="font-medium">{T.ISSUE_RESOLVED_LINE}</span> “{issue.resolution}”</span>}
      <div className={open ? "ml-auto flex items-center gap-3" : "flex items-center gap-3"}>
        <details className="relative">
          <summary className="cursor-pointer list-none text-xs font-medium underline underline-offset-2">{T.ISSUE_DETAILS}</summary>
          <div className="absolute right-0 z-20 mt-2 w-72 space-y-1 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700 shadow-lg">
            <p className="font-semibold text-slate-900">{typeLabel}</p>
            <p className="whitespace-pre-wrap break-words">“{issue.description}”</p>
            <p className="text-slate-500">{T.ISSUE_REPORTED_AT} {formatIssueTime(issue.reportedAt, locale)}</p>
            {!open && issue.resolvedAt && <>
              <p className="pt-1 font-semibold text-slate-900">{T.ISSUE_GUIDANCE_LABEL}</p>
              <p className="whitespace-pre-wrap break-words">“{issue.resolution}”</p>
              <p className="text-slate-500">{T.ISSUE_RESOLVED_AT} {formatIssueTime(issue.resolvedAt, locale)}</p>
            </>}
          </div>
        </details>
        {open && <button type="button" onClick={onWithdraw}
          className="text-xs font-medium underline underline-offset-2">{T.ISSUE_WITHDRAW}</button>}
      </div>
    </div>
  );
};

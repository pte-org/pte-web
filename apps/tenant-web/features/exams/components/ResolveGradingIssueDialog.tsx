"use client";

import { useState, type ReactElement } from "react";
import type { HostGradingIssueResponse } from "@pte/api-client";
import { Button, Modal, Textarea, useLocale, useToast } from "@pte/ui";
import { useExaminerIssueOptions } from "@/features/examiner/hooks/useExaminerWorkText";
import { formatIssueTime } from "@/features/examiner/utils/questionIssues";
import { useResolveGradingIssue } from "../api/gradingIssues";
import { useGradingIssueText } from "../hooks/useGradingIssueText";

interface ResolveGradingIssueDialogProps {
  sessionPublicId: string;
  issue: HostGradingIssueResponse;
  examinerName: string;
  onClose: () => void;
}

/**
 * The issue in full. While open, the host writes guidance for the examiner (required) and marks it resolved, which
 * unlocks the question; a resolved or withdrawn issue opens read-only.
 */
export const ResolveGradingIssueDialog = ({
  sessionPublicId, issue, examinerName, onClose,
}: ResolveGradingIssueDialogProps): ReactElement => {
  const text = useGradingIssueText();
  const { locale } = useLocale();
  const { showToast } = useToast();
  const typeLabel = useExaminerIssueOptions().find((option) => option.value === issue.type)?.label ?? issue.type;
  const resolve = useResolveGradingIssue(sessionPublicId);
  const [guidance, setGuidance] = useState("");
  const open = issue.status === "OPEN";

  const submit = async (): Promise<void> => {
    try {
      await resolve.mutateAsync({ issuePublicId: issue.issuePublicId, resolution: guidance.trim() });
      showToast(text.resolved, { tone: "success" });
      onClose();
    } catch {
      showToast(text.resolveFailed, { tone: "error" });
    }
  };

  const field = (label: string, value: string): ReactElement => (
    <div className="grid grid-cols-[8rem_1fr] gap-2 text-sm">
      <dt className="text-[var(--ink-secondary)]">{label}</dt>
      <dd className="whitespace-pre-wrap break-words text-[var(--ink-primary)]">{value}</dd>
    </div>
  );

  return (
    <Modal open onClose={onClose} title={open ? text.dialogResolveTitle : text.dialogViewTitle} size="md">
      <div className="space-y-4 p-4">
        <dl className="space-y-2">
          {field(text.fieldStudent, issue.studentName ?? text.unknownStudent)}
          {field(text.fieldQuestion, issue.questionNumber ? String(issue.questionNumber) : "—")}
          {field(text.fieldExaminer, examinerName)}
          {field(text.fieldType, typeLabel)}
          {field(text.fieldDescription, `“${issue.description}”`)}
          {field(text.fieldReportedAt, formatIssueTime(issue.reportedAt, locale))}
          {issue.status === "RESOLVED" && issue.resolvedAt && <>
            {field(text.guidanceLabel, `“${issue.resolution ?? ""}”`)}
            {field(text.fieldResolvedAt, formatIssueTime(issue.resolvedAt, locale))}
          </>}
          {issue.status === "WITHDRAWN" && issue.resolvedAt
            && field(text.fieldWithdrawnAt, formatIssueTime(issue.resolvedAt, locale))}
        </dl>
        {open && <Textarea id="grading-issue-guidance" label={`${text.guidanceLabel} *`} rows={3} maxLength={2000}
          value={guidance} placeholder={text.guidancePlaceholder} onChange={(event) => setGuidance(event.target.value)} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onClose}>{open ? text.cancel : text.close}</Button>
          {open && <Button size="sm" disabled={!guidance.trim() || resolve.isPending} onClick={() => void submit()}>
            {resolve.isPending ? text.resolving : text.confirmResolve}</Button>}
        </div>
      </div>
    </Modal>
  );
};

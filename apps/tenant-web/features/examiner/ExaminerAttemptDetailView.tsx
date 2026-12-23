"use client";
import { useState, type ReactElement } from "react";
import { Alert, Badge, Button, TabPanel, Tabs } from "@pte/ui";
import { ExaminerGradingHistoryTable } from "./components/ExaminerGradingHistoryTable";
import { getExaminerBlockingText } from "./hooks/useExaminerWorkText";
import { ExaminerAttemptHeader } from "./components/ExaminerAttemptHeader";
import { ExaminerAttemptContent } from "./components/ExaminerAttemptContent";
import { ExaminerAttemptDialogs } from "./components/ExaminerAttemptDialogs";
import { QuestionListButton } from "./components/QuestionListButton";
import { OpenIssuesChip } from "./components/OpenIssuesChip";
import { useExaminerAttemptController } from "./useExaminerAttemptController";
import { useExaminerAttemptBreadcrumb } from "./hooks/useExaminerAttemptBreadcrumb";
export const ExaminerAttemptDetailView = (props: { sessionPublicId: string; attemptPublicId: string; onBack?: () => void }): ReactElement => {
  const state = useExaminerAttemptController(props);
  const { T, query, attemptTitle, workflowStatus, setReportIssueOpen, workflow, isFinalizing, hasUnsaved,
    isSavingDraft, reportIssueBlock, openIssueNumbers, handleJumpToFirstIssue } = state;
  const reportIssueHint = reportIssueBlock === "open" ? T.REPORT_BLOCKED_OPEN
    : reportIssueBlock === "unsaved" ? T.REPORT_BLOCKED_UNSAVED : undefined;
  useExaminerAttemptBreadcrumb(props.sessionPublicId, props.attemptPublicId, query.data);
  const [activeTab, setActiveTab] = useState("marking");
  const [historyVisited, setHistoryVisited] = useState(false);
  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      <ExaminerAttemptHeader
        title={attemptTitle}
        publicationState={query.data?.publicationState}
        submittedCount={query.data?.submittedAnswerCount ?? 0}
        eligibleCount={query.data?.eligibleAnswerCount ?? 0}
        statusBadge={<>
          {workflowStatus === "PENDING" ? (
            <Badge variant="neutral">{T.STATUS_PENDING}</Badge>
          ) : workflowStatus === "IN_PROGRESS" ? (
            <Badge variant="warning">{T.STATUS_IN_PROGRESS}</Badge>
          ) : (
            <Badge variant="success">{T.STATUS_COMPLETED}</Badge>
          )}
          <OpenIssuesChip text={T} numbers={openIssueNumbers} onJump={handleJumpToFirstIssue} />
        </>}
        actions={<div className="flex items-center gap-2">
          <QuestionListButton state={state} />
          {/* Greyed out once finalized (the API refuses), while this question already waits for the host, or while a
              score is unsaved (reporting locks the question, which would strand the edit). The span carries the tooltip,
              since a disabled button gets no hover events. */}
          <span title={reportIssueHint}>
            <Button variant="primary" size="sm" className="whitespace-nowrap"
              disabled={reportIssueBlock !== null} onClick={() => setReportIssueOpen(true)}>
              {T.REPORT_ISSUE}
            </Button>
          </span>
          {workflow?.canFinalize && (
            <Button variant="primary" size="sm" className="whitespace-nowrap"
              disabled={isFinalizing || hasUnsaved || isSavingDraft}
              onClick={() => state.setFinalizeOpen(true)}>{isFinalizing ? T.FINALIZING : T.FINALIZE_WORK}</Button>
          )}
        </div>}
      />

      {/* The header already announces a published cohort, and the open-issues chip already says why finalizing is
          blocked; repeating either as a notice would show it twice. */}
      {workflow?.blockingReason && workflow.blockingReason !== "OPEN_GRADING_ISSUES"
        && !(workflow.blockingReason === "ALREADY_PUBLISHED" && query.data?.publicationState === "PUBLISHED") && (
        <Alert tone="warning" title={T.SCORING_NOTICE_TITLE}>
          {getExaminerBlockingText(T, workflow.blockingReason)}
        </Alert>
      )}

      <Tabs id="examiner-attempt" variant="minimal" value={activeTab}
        items={[{ id: "marking", label: T.MARKING_TAB }, { id: "history", label: T.HISTORY_AUDIT }]}
        onChange={(tab) => { setActiveTab(tab); if (tab === "history") setHistoryVisited(true); }} />
      <TabPanel id="examiner-attempt-panel-marking" labelledBy="examiner-attempt-tab-marking" active={activeTab === "marking"} keepMounted>
        <ExaminerAttemptContent state={state} />
      </TabPanel>
      {historyVisited && <TabPanel id="examiner-attempt-panel-history" labelledBy="examiner-attempt-tab-history" active={activeTab === "history"} keepMounted>
        <ExaminerGradingHistoryTable sessionPublicId={state.sessionPublicId} attemptPublicId={state.attemptPublicId} />
      </TabPanel>}

      <ExaminerAttemptDialogs state={state} />
    </div>
  );
};

"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ExaminerAnswerDetailResponse } from "@pte/api-client";
import { useToast } from "@pte/ui";
import { examinerAttemptBackHref } from "./constants";
import { useExaminerWorkText } from "./hooks/useExaminerWorkText";
import { useExaminerAttempt, useExaminerIssues, useReportExaminerIssue, useStartExaminerWork, useWithdrawExaminerIssue } from "./api";
import type { MediaState } from "./components/AnswerContentRenderer";
import { useExaminerSubmissions } from "./useExaminerSubmissions";
import { draftInputError } from "./traitDraft";
import { formatAttemptTitle } from "./utils/attemptLabels";
import { getFinalizeFailureText } from "./utils/finalizeFailure";
import { latestIssueByAnswer, openIssueQuestionNumbers, reportIssueBlockOf } from "./utils/questionIssues";
/** Stable reference: a fresh `[]` per render makes the draft hook's `answers !== prevAnswers` check loop forever. */
const NO_ANSWERS: ExaminerAnswerDetailResponse[] = [];

export const useExaminerAttemptController = ({
  sessionPublicId,
  attemptPublicId,
  onBack,
}: {
  sessionPublicId: string;
  attemptPublicId: string;
  onBack?: () => void;
}) => {
  const T = useExaminerWorkText();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const listQuery = searchParams?.get("list");

  const query = useExaminerAttempt(sessionPublicId, attemptPublicId);
  const startMutation = useStartExaminerWork(sessionPublicId, attemptPublicId);
  const reportIssueMutation = useReportExaminerIssue(sessionPublicId, attemptPublicId);
  const issuesQuery = useExaminerIssues(sessionPublicId, attemptPublicId);
  const withdrawIssueMutation = useWithdrawExaminerIssue(sessionPublicId, attemptPublicId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [finalizeOpen, setFinalizeOpen] = useState(false);
  const [reportIssueOpen, setReportIssueOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [promptMedia, setPromptMedia] = useState<MediaState>("ready");
  const [responseMedia, setResponseMedia] = useState<MediaState>("ready");

  const answers = query.data?.answers ?? NO_ANSWERS;
  const workflow = query.data?.workflow;
  const carriedOverIds = useMemo(
    () => new Set((workflow?.drafts ?? []).filter((d) => d.carriedOver).map((d) => d.answerPublicId)),
    [workflow?.drafts],
  );
  const currentAnswer = answers[currentIndex] ?? null;
  const issuesByAnswer = useMemo(() => latestIssueByAnswer(issuesQuery.data ?? []), [issuesQuery.data]);
  const openIssueNumbers = useMemo(() => openIssueQuestionNumbers(answers, issuesByAnswer), [answers, issuesByAnswer]);
  const openIssueAnswerIds = useMemo(() => new Set([...issuesByAnswer]
    .filter(([, issue]) => issue.status === "OPEN").map(([answerId]) => answerId)), [issuesByAnswer]);
  /** The newest issue of the question on screen (none once withdrawn); an open one locks its score. */
  const currentIssue = currentAnswer ? issuesByAnswer.get(currentAnswer.answerPublicId) ?? null : null;
  const currentLocked = currentIssue?.status === "OPEN";
  const attemptTitle = query.data
    ? formatAttemptTitle(T.ATTEMPT_LABEL, {
        attemptPublicId,
        sessionName: query.data.sessionName,
        attemptOrdinal: query.data.attemptOrdinal,
      })
    : T.ATTEMPT_LABEL;

  const {
    drafts,
    activeDraft,
    hasUnsaved,
    isStale,
    isSavingDraft,
    isFinalizing,
    handleScoreChange,
    handleTraitChange,
    handleGapReasonChange,
    handleCommentChange,
    handleApplyAiScore,
    handleAcknowledgeStale,
    handleSaveDraft,
    handleFinalizeAttempt,
  } = useExaminerSubmissions({
    answers,
    currentAnswer,
    workflow,
    sessionPublicId,
    attemptPublicId,
    refetchAttempt: () => query.refetch(),
  });

  const executeBack = (): void => {
    if (onBack) {
      onBack();
    } else {
      router.push(examinerAttemptBackHref(sessionPublicId, listQuery));
    }
  };

  const handleBack = (): void => {
    if (hasUnsaved) {
      setConfirmLeaveOpen(true);
    } else {
      executeBack();
    }
  };

  const handleSelectIndex = (index: number): void => {
    setCurrentIndex(index);
    setPromptMedia("ready");
    setResponseMedia("ready");
  };

  const handleStartWork = async () => {
    await startMutation.mutateAsync({
      requestPublicId: crypto.randomUUID(),
      expectedWorkVersion: workflow?.workVersion ?? 0,
    });
    void query.refetch();
  };

  const handleSaveClick = async (): Promise<boolean> => {
    const draft = currentAnswer ? drafts[currentAnswer.answerPublicId] : undefined;
    const problem = currentAnswer && draft ? draftInputError(currentAnswer.rubric, draft) : null;
    if (problem) {
      showToast(problem === "SCORE" ? T.SCORE_INVALID : T.TRAITS_INVALID, { tone: "error" });
      return false;
    }
    const saved = await handleSaveDraft();
    showToast(saved ? T.SAVE_SUCCESS : T.SAVE_FAILED, { tone: saved ? "success" : "error" });
    return saved;
  };

  /** Saves every answer with unsaved changes, then leaves; stays (with an error) if any of them cannot be saved. */
  const saveAllDirty = async (): Promise<boolean> => {
    const dirtyIds = Object.entries(drafts).filter(([, draft]) => draft.isDirty).map(([answerId]) => answerId);
    for (const answerId of dirtyIds) {
      if (!(await handleSaveDraft(answerId))) {
        showToast(T.SAVE_BEFORE_LEAVE_FAILED, { tone: "error" });
        return false;
      }
    }
    return true;
  };
  const handleSaveAndLeave = async (): Promise<void> => {
    if (!(await saveAllDirty())) return;
    setConfirmLeaveOpen(false);
    executeBack();
  };
  /** Same as "save and leave" for a sidebar link or the browser's Back button (via UnsavedChangesGuard). */
  const saveThen = (proceed: () => void): void => { void saveAllDirty().then((saved) => { if (saved) proceed(); }); };

  const handleConfirmFinalize = async () => {
    let reason = T.FINALIZE_FAILED;
    const success = await handleFinalizeAttempt((error) => {
      reason = getFinalizeFailureText(error, T, answers.map((answer) => answer.answerPublicId));
    });
    if (success) {
      setFinalizeOpen(false);
    } else {
      showToast(reason, { tone: "error" });
    }
  };

  const handleReportIssue = async (type: import("@pte/api-client").ExaminerGradingIssueType, description: string) => {
    if (!currentAnswer) return;
    try {
      await reportIssueMutation.mutateAsync({
        requestPublicId: crypto.randomUUID(),
        expectedWorkVersion: workflow?.workVersion ?? 0,
        answerPublicId: currentAnswer.answerPublicId,
        type,
        description,
      });
    } catch {
      showToast(T.REPORT_ISSUE_FAILED, { tone: "error" });
      return;
    }
    setReportIssueOpen(false);
    void query.refetch();
  };

  const handleWithdrawIssue = async (): Promise<void> => {
    if (!currentIssue || currentIssue.status !== "OPEN") return;
    try {
      await withdrawIssueMutation.mutateAsync(currentIssue.issuePublicId);
      setWithdrawOpen(false);
    } catch {
      showToast(T.WITHDRAW_FAILED, { tone: "error" });
    }
  };

  /** The chip in the header jumps to the lowest-numbered question still waiting for the host. */
  const handleJumpToFirstIssue = (): void => {
    if (openIssueNumbers.length > 0) handleSelectIndex(openIssueNumbers[0] - 1);
  };

  const workflowStatus = workflow?.status ?? (query.data?.submittedAnswerCount === query.data?.eligibleAnswerCount ? "COMPLETED" : "IN_PROGRESS");
  const reportIssueBlock = reportIssueBlockOf(workflow, currentLocked, hasUnsaved);

  return { T, query, startMutation, reportIssueMutation, currentIndex, confirmLeaveOpen, finalizeOpen, reportIssueOpen, promptMedia, responseMedia, answers, workflow, carriedOverIds, currentAnswer, attemptTitle, drafts, activeDraft, hasUnsaved, isStale, isSavingDraft, isFinalizing, handleScoreChange, handleTraitChange, handleGapReasonChange, handleCommentChange, handleApplyAiScore, handleAcknowledgeStale, handleBack, handleSelectIndex, handleStartWork, handleSaveClick, handleSaveAndLeave, saveThen, handleConfirmFinalize, handleReportIssue, workflowStatus, reportIssueBlock, issuesByAnswer, openIssueAnswerIds, openIssueNumbers, currentIssue, currentLocked, withdrawOpen, setWithdrawOpen, withdrawIssueMutation, handleWithdrawIssue, handleJumpToFirstIssue, executeBack, setConfirmLeaveOpen, setFinalizeOpen, setReportIssueOpen, setPromptMedia, setResponseMedia, sessionPublicId, attemptPublicId };
};
export type ExaminerAttemptController = ReturnType<typeof useExaminerAttemptController>;

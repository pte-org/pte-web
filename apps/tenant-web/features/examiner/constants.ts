import type {
  ExaminerGradingIssueType,
  ExaminerGradingOperation,
  ExaminerQueueStatus,
} from "@pte/api-client";

export const EXAMINER_QUEUE_QUERY_KEY = ["examinerWorkQueue"] as const;
export const EXAMINER_ATTEMPT_QUERY_KEY = ["examinerAttemptWork"] as const;

/** Attempts listed in each box of the overview; the rest are reached through the marking queue. */
export const OVERVIEW_ATTEMPT_LIMIT = 5;

/** A band gap to the AI at or above this asks the examiner to note the reason (AI calibration data). */
export const AI_GAP_THRESHOLD = 2;
/** A trait with more bands than this (e.g. Read Aloud word count) is entered as a number, not a card per band. */
export const TRAIT_NUMERIC_INPUT_MIN_MAX_SCORE = 10;
/** Matches the server limit on one reason (RubricConstants.MAX_AI_GAP_REASON_LENGTH). */
export const AI_GAP_REASON_MAX_LENGTH = 500;

/** One marking panel; the panels stack in rows and the page itself scrolls. */
export const EXAMINER_COLUMN_CLASS = "min-w-0 space-y-3 rounded-2xl border p-3";

export type ExaminerColumnTone = "prompt" | "ai" | "examiner";

/**
 * Each column is a light wash of its own colour with a hairline edge of the same hue, as the vendor question board
 * does, so the white cards stand out and the three areas read apart at a glance. The header dot repeats the colour.
 */
export const EXAMINER_COLUMN_TONE: Record<ExaminerColumnTone, { column: string; dot: string }> = {
  prompt: {
    column: "bg-[color-mix(in_srgb,#0ea5e9_6%,var(--surface-card))] border-[color-mix(in_srgb,#0ea5e9_16%,var(--shell-border))]",
    dot: "bg-sky-500",
  },
  ai: {
    column: "bg-[color-mix(in_srgb,#8b5cf6_6%,var(--surface-card))] border-[color-mix(in_srgb,#8b5cf6_16%,var(--shell-border))]",
    dot: "bg-violet-500",
  },
  examiner: {
    column: "bg-[color-mix(in_srgb,#22c55e_6%,var(--surface-card))] border-[color-mix(in_srgb,#22c55e_16%,var(--shell-border))]",
    dot: "bg-green-500",
  },
};

export const EXAMINER_WORK_TEXT = {
  TITLE: "Examiner marking queue",
  FILTER_LABEL: "Queue status",
  STATUS_ALL: "All assignments",
  STATUS_PENDING: "Not started",
  STATUS_IN_PROGRESS: "In progress",
  STATUS_COMPLETED: "Completed",
  LOADING_QUEUE: "Loading assigned work…",
  QUEUE_ERROR: "Your marking queue could not be loaded.",
  EMPTY_QUEUE: "No assigned attempts in this queue.",
  ATTEMPT_LABEL: "Assigned attempt",
  SESSION_LABEL: "Session",
  PROGRESS_LABEL: "Answers submitted",
  OPEN_ATTEMPT: "Open marking work",
  BACK_TO_QUEUE: "Back to queue",
  LOADING_DETAIL: "Loading attempt answers…",
  DETAIL_ERROR: "Attempt work could not be loaded.",
  NO_ANSWERS: "This assignment has no currently available eligible answers.",
  PROMPT: "Question prompt",
  PROMPT_TRANSCRIPT: "Audio transcript",
  REFERENCE_ANSWER: "Reference answer",
  CORRECT_ANSWER: "Correct answer",
  OPTION_CORRECT: "(correct)",
  TRANSCRIPT_MISSING: "No transcript is available; listen to the recording.",
  STUDENT_RESPONSE: "Student response",
  SCORE_LABEL: "Your score (0–100)",
  SUBMIT_SCORE: "Submit score",
  SUBMITTING: "Saving…",
  SAVED: "Score submitted",
  READ_ONLY: "Submitted scores are read-only.",
  SCORE_INVALID: "Enter a whole number from 0 to 100.",
  SUBMIT_ERROR: "Score could not be submitted.",
  AUDIO_UNAVAILABLE: "Audio playback is unavailable.",
  AUDIO_FAILED: "Audio failed to load.",
  IMAGE_FAILED: "Image failed to load.",
  RETRY: "Retry",
  LOADING_MEDIA: "Loading media…",
  IMAGE_ALT: "Question image prompt",
  AI_REFERENCE_TITLE: "AI Scoring Reference",
  AI_DETAILS: "AI score details",
  SAVE_AND_NEXT: "Save & next question",
  UNSAVED_DRAFT: "Unsaved changes",
  AI_STATUS_AVAILABLE: "AI reference available",
  AI_STATUS_PENDING: "AI scoring in progress",
  AI_STATUS_FAILED: "AI scoring failed",
  AI_STATUS_UNAVAILABLE: "No AI reference for this question",
  USE_AI_SCORE: "Use AI score",
  DECISION_CONFIRM_AI: "Confirmed AI Score",
  DECISION_MANUAL: "Manual Examiner Score",
  DECISION_LEGACY: "Legacy Imported Score",
  CONFIRM_TITLE: "Confirm Score Submission",
  CONFIRM_DESCRIPTION: "You are about to commit your score decision. Once submitted, examiner scores cannot be changed.",
  CONFIRM_ACTION: "Confirm and submit",
  CANCEL: "Cancel",
  DIFF_FROM_AI: "Diff vs AI",
  STALE_REFERENCE_WARNING: "The underlying review state or AI reference changed while you were reviewing. Please verify before submitting.",
  ACKNOWLEDGE_STALE: "Review updated reference",
  STALE_REJECTED_MESSAGE: "The submission was rejected because the criteria or AI reference changed. Please review the updated version and submit a new confirmation.",
  BLOCKED_FINALIZATION: "Scoring submission is currently blocked",
  TARGET_ANSWER: "Answer",
  DECISION_KIND_LABEL: "Decision mode",
  EXPECTED_VERSION: "Review version",
  REQUEST_ID: "Request key",
  NAV_TITLE: "Question List",
  NAV_FILTER_ALL: "All",
  NAV_FILTER_TODO: "Not marked",
  NAV_FILTER_DONE: "Marked",
  NAV_EMPTY: "No questions in this view.",
  PREV_QUESTION: "Previous",
  NEXT_QUESTION: "Next",
  STATUS_SAVED: "Saved",
  STATUS_DRAFT: "Draft",
  PUBLISHED_WARNING: "This cohort has already been published. Scoring is closed.",
  SAVE_BEFORE_LEAVE_FAILED: "Some marks could not be saved. Choose every trait of the open questions, then try again.",
  MEDIA_ERROR_WARNING: "Required prompt or response media failed to load. Please retry loading before scoring.",
  REFRESH_MEDIA: "Refresh media URLs",
  UNKNOWN_OUTCOME_TITLE: "Submission Outcome Unresolved",
  UNKNOWN_OUTCOME_MESSAGE: "The score submission encountered an error and its outcome is unconfirmed. You can retry the identical request or reconcile with the server.",
  RETRY_IDENTICAL: "Retry identical submission",
  RECONCILE_SERVER: "Reconcile with server",
  CONFIRM_INVALIDATED_WARNING: "The underlying question, review version, or media state changed while this dialog was open. Please close this dialog and review the latest content.",
  START_WORK: "Start marking",
  STARTING_WORK: "Starting…",
  SAVE_DRAFT: "Save",
  SAVING_DRAFT: "Saving…",
  DRAFT_SAVED: "Saved",
  SAVE_SUCCESS: "Score saved. Remember to finalize the attempt when every answer is marked.",
  SAVE_FAILED: "Could not save the score. Please check your connection and try again.",
  TRAITS_INVALID: "Every trait score must be a whole number within its allowed range.",
  FINALIZE_FAILED: "Could not finalize the attempt. Please reload the page and try again.",
  FINALIZE_FAILED_NETWORK: "Could not reach the server to finalize the attempt. Check your connection and try again.",
  FINALIZE_MISSING_DRAFT: "Question {n} has not been marked yet. Mark and save every question, then finalize again.",
  FINALIZE_STALE_DRAFT: "The score for question {n} changed elsewhere. Reload the page, review it and save it again.",
  FINALIZE_STALE_WORK: "This attempt was changed elsewhere (another tab or examiner). Reload the page and finalize again.",
  FINALIZE_POOL_CHANGED: "The list of answers to mark has changed. Reload the page and finalize again.",
  FINALIZE_NOT_STARTED: "You have not started marking this attempt yet.",
  FINALIZE_ALREADY: "This attempt has already been finalized. Reload the page to see it.",
  FINALIZE_CARRIED_OVER: "Drafts handed over from the previous examiner must be reviewed and saved again before finalizing.",
  FINALIZE_PUBLISHED: "Scores for this session are already published, so the attempt can no longer be finalized.",
  COMMENT_LABEL: "Examiner feedback / comment",
  COMMENT_PLACEHOLDER: "Optional note or rationale (max 2000 chars)",
  FINALIZE_WORK: "Finalize attempt",
  FINALIZING: "Finalizing…",
  CONFIRM_FINALIZE_TITLE: "Confirm attempt finalization",
  CONFIRM_FINALIZE_DESC: "You are about to commit scores for all eligible answers in this attempt. Once finalized, scores cannot be modified.",
  REPORT_ISSUE: "Report issue",
  REPORT_ISSUE_TITLE: "Report grading issue",
  ISSUE_TYPE_LABEL: "Issue type",
  ISSUE_DESC_LABEL: "Issue description",
  SUBMIT_ISSUE: "Submit issue",
  GUIDELINES: "Marking guidelines",
  GUIDELINES_TITLE: "Examiner scoring guidelines",
  HISTORY_AUDIT: "Grading History & Audit",
  MARKING_TAB: "Marking",
  SUBMISSION_BLOCKED: "Submission Blocked",
  PROPOSED_SCORE: "Proposed Score:",
  STALE_REFERENCE: "Stale Reference",
  MEDIA_UNAVAILABLE_TITLE: "Media Unavailable",
  SUBMISSION_BLOCKED_FALLBACK: "You cannot submit scores for this answer.",
  PUBLISHED_COHORT: "Published Cohort",
  SCORED_OVER_TOTAL: "Scored / Total",
  TABLE_HEADER_SCORES: "Scores",
  TABLE_HEADER_AVG_SCORE: "Avg Score",
  TABLE_HEADER_VERSION: "Version",
  TABLE_HEADER_ACTION: "Action",
  REGRADE_LABEL: "(regrade)",
  QUESTIONS_SUFFIX: "questions",
  WORD_COUNT_PREFIX: "Word count: ",
  SELECTED_PREFIX: "Selected: ",
  SELECTED_WORD_INDEXES_PREFIX: "Selected word indexes: ",
  NOT_STARTED_TITLE: "Not started",
  SCORE_LABEL_SHORT: "Score:",
  ISSUE_TYPE_AUDIO: "Audio unavailable or unplayable",
  ISSUE_TYPE_MEDIA: "Image or media unavailable",
  ISSUE_TYPE_DATA: "Corrupted or missing response data",
  ISSUE_TYPE_OTHER: "Other issue",
  ISSUE_DESC_PLACEHOLDER: "Describe the issue preventing grading in detail (max 2000 chars)...",
  SUBMITTING_ISSUE: "Submitting…",
  SEARCH_BTN: "Search",
  SCORING_NOTICE_TITLE: "Scoring Status Notice",
  SCORE_PLACEHOLDER: "0–100",
  BLOCK_ALREADY_PUBLISHED: "Results for this cohort have already been published.",
  BLOCK_WAITING_FOR_HOST_FREEZE: "Waiting for the Host to freeze the cohort.",
  BLOCK_COHORT_NOT_MANUAL: "This cohort is not marked manually by examiners.",
  BLOCK_EXCLUDED_FROM_COHORT: "This attempt was excluded from the grading cohort.",
  BLOCK_CARRIED_OVER_DRAFTS:
    "Some drafts were carried over from the previous Examiner. Review each flagged question and save it (even with the same score) before finalizing.",
  CARRIED_OVER_BADGE: "From previous Examiner",
  CARRIED_OVER_HINT:
    "This draft was saved by the previous Examiner. Review it and save it to confirm.",
} as const;

export const EXAMINER_ISSUE_OPTIONS: { value: ExaminerGradingIssueType; label: string }[] = [
  { value: "AUDIO_UNAVAILABLE", label: EXAMINER_WORK_TEXT.ISSUE_TYPE_AUDIO },
  { value: "MEDIA_UNAVAILABLE", label: EXAMINER_WORK_TEXT.ISSUE_TYPE_MEDIA },
  { value: "RESPONSE_DATA", label: EXAMINER_WORK_TEXT.ISSUE_TYPE_DATA },
  { value: "OTHER", label: EXAMINER_WORK_TEXT.ISSUE_TYPE_OTHER },
];

export const EXAMINER_QUEUE_STATUSES: { value: ExaminerQueueStatus; label: string }[] = [
  { value: "ALL", label: EXAMINER_WORK_TEXT.STATUS_ALL },
  { value: "PENDING", label: EXAMINER_WORK_TEXT.STATUS_PENDING },
  { value: "IN_PROGRESS", label: EXAMINER_WORK_TEXT.STATUS_IN_PROGRESS },
  { value: "COMPLETED", label: EXAMINER_WORK_TEXT.STATUS_COMPLETED },
];

export const VALID_EXAMINER_QUEUE_STATUSES: readonly ExaminerQueueStatus[] = [
  "ALL",
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
] as const;

export function parseExaminerQueueStatus(val: string | null | undefined): ExaminerQueueStatus {
  if (val && VALID_EXAMINER_QUEUE_STATUSES.includes(val as ExaminerQueueStatus)) {
    return val as ExaminerQueueStatus;
  }
  return "ALL";
}

function examinerListParams(
  status: ExaminerQueueStatus,
  page: number,
  search: string,
  sort: string,
  fromDate: string,
  toDate: string,
): URLSearchParams {
  const params = new URLSearchParams({ status });
  if (page > 0) params.set("page", String(page));
  if (search.trim()) params.set("search", search.trim());
  if (sort && sort !== "ASSIGNED_ASC") params.set("sort", sort);
  if (fromDate) params.set("fromDate", fromDate);
  if (toDate) params.set("toDate", toDate);
  return params;
}

/** Queue URL for a filter state; always carries `status` because the page falls back to the overview without it. */
export function buildExaminerQueueHref(
  status: ExaminerQueueStatus,
  page: number,
  search: string,
  sort: string,
  fromDate = "",
  toDate = "",
): string {
  return `/examiner/work?${examinerListParams(status, page, search, sort, fromDate, toDate).toString()}`;
}

/** Filter state both the session queue and one session's attempt list keep in the URL. */
export interface ExaminerListState {
  status: ExaminerQueueStatus;
  page: number;
  search: string;
  sort: string;
  fromDate: string;
  toDate: string;
}

/**
 * URL of one session's attempt list. `queueQuery` is the query string of the queue it was opened from, kept so the way
 * back restores that queue; `fromStatus` keeps the queue highlighted in the sidebar.
 */
export function buildExaminerSessionHref(
  sessionPublicId: string,
  queueQuery: string,
  state: ExaminerListState,
): string {
  const { status, page, search, sort, fromDate, toDate } = state;
  const params = examinerListParams(status, page, search, sort, fromDate, toDate);
  params.set("fromStatus", parseExaminerQueueStatus(new URLSearchParams(queueQuery).get("status")));
  params.set("from", queueQuery);
  return `/examiner/work/${encodeURIComponent(sessionPublicId)}?${params.toString()}`;
}

/** URL of an attempt opened from a session's attempt list, which `sessionHref` identifies. */
export function buildExaminerAttemptHref(
  sessionPublicId: string,
  attemptPublicId: string,
  sessionHref: string,
): string {
  const list = sessionHref.slice(sessionHref.indexOf("?") + 1);
  const params = new URLSearchParams({
    fromStatus: parseExaminerQueueStatus(new URLSearchParams(list).get("status")),
    list,
  });
  return `/examiner/work/${encodeURIComponent(sessionPublicId)}/${encodeURIComponent(attemptPublicId)}?${params.toString()}`;
}

/** The queue to return to from a session's attempt list. The path is fixed; only the query comes from the URL. */
export function examinerQueueBackHref(queueQuery: string | null | undefined): string {
  return queueQuery ? `/examiner/work?${queueQuery}` : buildExaminerQueueHref("ALL", 0, "", "ASSIGNED_ASC");
}

/** The session's attempt list an attempt returns to: as it was left, or unfiltered when opened from elsewhere. */
export function examinerAttemptBackHref(sessionPublicId: string, listQuery: string | null | undefined): string {
  if (listQuery) return `/examiner/work/${encodeURIComponent(sessionPublicId)}?${listQuery}`;
  return buildExaminerSessionHref(sessionPublicId, "status=ALL", {
    status: "ALL",
    page: 0,
    search: "",
    sort: "ASSIGNED_ASC",
    fromDate: "",
    toDate: "",
  });
}

export const EXAMINER_HISTORY_DIALOG_TEXT = {
  TITLE_PREFIX: "Grading History & Audit Trail",
  DESCRIPTION: "Immutable audit record of all scoring and workflow transitions for this assigned attempt.",
  LOADING: "Loading audit history…",
  ERROR_TITLE: "Could not load grading history.",
  RETRY: "Retry",
  EMPTY_TITLE: "No grading events recorded yet.",
  COL_TIMESTAMP: "Timestamp",
  COL_ACTION: "Action",
  COL_ACTOR: "Actor",
  COL_TARGET_VERSION: "Target / Version",
  COL_SCORE_VALUES: "Score Values",
  COL_RUBRIC: "Rubric",
  COL_REASON_NOTES: "Reason / Notes",
  ATTEMPT_LEVEL: "Attempt level",
  PREVIOUS: "Previous",
  NEXT: "Next",
  CLOSE: "Close",
  OP_STARTED: "Started",
  OP_DRAFT_SAVED: "Score saved",
  OP_SCORE_CHANGED: "Score Changed",
  OP_FINALIZED: "Finalized",
  OP_REOPENED: "Reopened",
  OP_REGRADED: "Regraded",
  OP_ISSUE_REPORTED: "Issue Reported",
  OP_ISSUE_RESOLVED: "Issue Resolved",
  ANSWER_PREFIX: "Ans: #",
  PAGE_LABEL: "Page",
  PAGE_OF: "of",
} as const;

/** Widened so a translated catalog can satisfy the same shape as the English `as const` source. */
export type ExaminerWorkText = { -readonly [K in keyof typeof EXAMINER_WORK_TEXT]: string };
export type ExaminerHistoryText = { -readonly [K in keyof typeof EXAMINER_HISTORY_DIALOG_TEXT]: string };
export type ExaminerGuidelinesText = { -readonly [K in keyof typeof EXAMINER_GUIDELINES_DIALOG_TEXT]: string };

export const EXAMINER_OPERATION_BADGES: Record<
  ExaminerGradingOperation,
  { label: string; variant: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  START: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_STARTED, variant: "info" },
  SAVE_DRAFT: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_DRAFT_SAVED, variant: "neutral" },
  SCORE_CHANGE: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_SCORE_CHANGED, variant: "warning" },
  FINALIZE: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_FINALIZED, variant: "success" },
  REOPEN: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_REOPENED, variant: "warning" },
  REGRADE: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_REGRADED, variant: "warning" },
  REPORT_ISSUE: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_ISSUE_REPORTED, variant: "danger" },
  RESOLVE_ISSUE: { label: EXAMINER_HISTORY_DIALOG_TEXT.OP_ISSUE_RESOLVED, variant: "success" },
};

export const EXAMINER_GUIDELINES_DIALOG_TEXT = {
  LOADING: "Loading scoring guidelines…",
  POLICY_TITLE: "Scoring Scale & Policy",
  SCALE_PREFIX: "Scale: ",
  TASK_CRITERIA_TITLE: "Task Criteria",
  TEMPLATE_PREFIX: "Template: ",
  STANDARD_RUBRIC_FALLBACK: "Standard scalar 0–100 rubric applies.",
  EMPTY_TITLE: "No specific guidelines configured for this session.",
  CLOSE: "Close",
} as const;

import { ANSWER_TABLE_HEADERS } from "./answers";

export const ATTEMPT_REVIEWS_QUERY_KEY = ["attemptReviews"] as const;
export const ATTEMPT_REPORT_QUERY_KEY = ["attemptReport"] as const;
/** How often the submissions are re-read while AI is still marking an answer. */
export const AI_SCORING_POLL_MS = 5_000;

export const ATTEMPTS_SECTION_TEXT = {
  EMPTY_TITLE: "No submissions yet",
  UNKNOWN_STUDENT: "Unknown student",
  VIEW: "View answers",
  BACK: "Back to submissions",
  PROGRESS: (scored: number, total: number) => `${scored} / ${total} scored`,
  NO_AI_ANSWERS: "No AI-scored answers",
  FAILED: (count: number) => `${count} failed`,
  IN_PROGRESS: (count: number) => `${count} in progress`,
  WAITING: (count: number) => `${count} waiting`,
  NOT_SUBMITTED: "—",
  NO_EXAMINER: "—",
  EXAMINER_NOT_STARTED: (saved: number, total: number) => `Not started · ${saved}/${total}`,
  EXAMINER_IN_PROGRESS: (saved: number, total: number) => `Marking · ${saved}/${total} answers`,
  EXAMINER_FINALIZED: "Finalized",
} as const;

export const ATTEMPT_SCORE_TEXT = {
  TITLE: "Score summary",
  PROVISIONAL: "Not yet published to the student",
  UNSELECTED_AI_NOTE:
    "Answers an examiner has not scored yet are counted by their AI score for now. The examiner's score is the official one and replaces it.",
  OVERALL_NOTE: "Overall is only calculated when the exam covers all 4 skills.",
  OVERALL: "Overall",
  SCALE: "Score scale",
  INSUFFICIENT: "Insufficient data",
  ERROR: "Unable to load this student's score summary.",
  NO_SCORE: "—",
  SKILL_LABELS: {
    SPEAKING: "Speaking",
    WRITING: "Writing",
    READING: "Reading",
    LISTENING: "Listening",
  } as Record<string, string>,
} as const;

/** Colours of the four skills, the same as the section tabs of the admin pages. */
export const SKILL_TONES: Record<string, string> = {
  SPEAKING: "bg-[var(--sky-tint)] text-[var(--sky-action)]",
  WRITING: "bg-[var(--mint-tint)] text-[var(--mint-action)]",
  READING: "bg-[var(--cream-tint)] text-[var(--cream-action)]",
  LISTENING: "bg-[var(--blush-tint)] text-[var(--blush-action)]",
};

export const ATTEMPT_TABLE_HEADERS = {
  STUDENT: "Student",
  SUBMITTED_AT: ANSWER_TABLE_HEADERS.SUBMITTED_AT,
  EXAMINER: "Examiner",
  EXAMINER_PROGRESS: "Examiner progress",
  PROGRESS: "AI scoring",
  ACTIONS: ANSWER_TABLE_HEADERS.ACTIONS,
} as const;

import type { Pair, Rule } from "./summary";

/**
 * Wording for the examiner grading log. The backend writes these sentences with the examiner, answer and attempt
 * ids inside; the log already shows who acted and on which attempt, so the ids are left out.
 */
const score = (value: string): string | null => (value === "null" ? null : value);

const draftSentence = (op: string, now: string, before: string): Pair => {
  const current = score(now);
  const previous = score(before);
  if (op === "SCORE_CHANGE" && current !== null && previous !== null) {
    return { vi: `Đổi điểm câu trả lời từ ${previous} thành ${current}`, en: `Changed an answer's score from ${previous} to ${current}` };
  }
  if (current === null) return { vi: "Lưu nháp chấm một câu trả lời", en: "Saved a draft grade for an answer" };
  return { vi: `Lưu nháp điểm ${current} cho một câu trả lời`, en: `Saved a draft score of ${current} for an answer` };
};

export const EXAMINER_RULES: readonly Rule[] = [
  {
    actions: ["SAVE_DRAFT", "SCORE_CHANGE"],
    pattern: /^Examiner \S+ (SAVE_DRAFT|SCORE_CHANGE) for answer \S+: score=(\S+) \(prev=(\S+)\)$/,
    render: (m) => draftSentence(m[1], m[2], m[3]),
  },
  {
    actions: ["START"],
    pattern: /^Grading started on attempt \S+$/,
    render: () => ({ vi: "Bắt đầu chấm bài thi", en: "Started grading the attempt" }),
  },
  {
    actions: ["REGRADE", "REOPEN"],
    pattern: /^Grading reopened for regrade on attempt \S+$/,
    render: () => ({ vi: "Mở lại bài thi để chấm lại", en: "Reopened the attempt for regrading" }),
  },
  {
    actions: ["FINALIZE"],
    pattern: /^Finalized grading for attempt \S+ \((\d+) answers?\)$/,
    render: (m) => ({
      vi: `Hoàn tất chấm ${m[1]} câu trả lời`,
      en: `Finalized grading of ${m[1]} ${Number(m[1]) === 1 ? "answer" : "answers"}`,
    }),
  },
  {
    actions: ["RESOLVE_ISSUE"],
    pattern: /^Resolved issue \S+ on attempt \S+$/,
    render: () => ({ vi: "Đã xử lý một sự cố khi chấm", en: "Resolved a grading issue" }),
  },
  {
    actions: ["REPORT_ISSUE"],
    pattern: /^Reported issue \S+ on attempt \S+$/,
    render: () => ({ vi: "Báo cáo một sự cố khi chấm", en: "Reported a grading issue" }),
  },
];

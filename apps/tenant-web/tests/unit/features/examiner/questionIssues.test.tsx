import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { ExaminerAnswerDetailResponse, ExaminerGradingIssueResponse } from "@pte/api-client";
import { EXAMINER_WORK_TEXT_VI } from "@/features/examiner/messages/workVi";
import { QuestionIssueLine } from "@/features/examiner/components/QuestionIssueLine";
import {
  latestIssueByAnswer, openIssueQuestionNumbers, openIssuesTooltip, reportIssueBlockOf,
} from "@/features/examiner/utils/questionIssues";

const issue = (answerPublicId: string, status: ExaminerGradingIssueResponse["status"], reportedAt = "2026-12-23T07:05:00Z",
  resolution: string | null = null): ExaminerGradingIssueResponse => ({
  issuePublicId: `${answerPublicId}-${reportedAt}`, sessionPublicId: "s", attemptPublicId: "a", answerPublicId,
  type: "AUDIO_UNAVAILABLE", description: "Audio chỉ có tiếng rè", status, reportedAt,
  resolvedAt: status === "OPEN" ? null : "2026-12-23T08:20:00Z", resolution,
});
const answers = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"]
  .map((answerPublicId) => ({ answerPublicId }) as ExaminerAnswerDetailResponse);

describe("question issues", () => {
  it("keeps each answer's newest issue and forgets a withdrawn one", () => {
    const latest = latestIssueByAnswer([
      issue("q1", "RESOLVED", "2026-12-23T06:00:00Z"), issue("q1", "OPEN", "2026-12-23T07:00:00Z"),
      issue("q2", "OPEN", "2026-12-23T06:00:00Z"), issue("q2", "WITHDRAWN", "2026-12-23T07:00:00Z"),
      issue("q3", "RESOLVED"),
    ]);
    expect(latest.get("q1")?.status).toBe("OPEN");
    expect(latest.has("q2")).toBe(false);
    expect(latest.get("q3")?.status).toBe("RESOLVED");
  });

  it("numbers open questions as the examiner sees them, ascending", () => {
    const latest = latestIssueByAnswer([issue("q3", "OPEN"), issue("q1", "OPEN"), issue("q2", "RESOLVED")]);
    expect(openIssueQuestionNumbers(answers, latest)).toEqual([1, 3]);
  });

  it("names up to five questions in the tooltip", () => {
    expect(openIssuesTooltip(EXAMINER_WORK_TEXT_VI, [3]))
      .toBe("Chưa thể chốt bài thi: câu 3 có sự cố chưa được host xử lý");
    expect(openIssuesTooltip(EXAMINER_WORK_TEXT_VI, [1, 3]))
      .toBe("Chưa thể chốt bài thi: câu 1, 3 có sự cố chưa được host xử lý");
    expect(openIssuesTooltip(EXAMINER_WORK_TEXT_VI, [1, 2, 3, 4, 5, 6, 7]))
      .toBe("Chưa thể chốt bài thi: câu 1, 2, 3, 4, 5 và 2 câu khác có sự cố chưa được host xử lý");
  });

  it("greys out Báo sự cố for finalized or unstarted work, an open issue, or an unsaved score", () => {
    const working = { status: "IN_PROGRESS", canStart: false };
    expect(reportIssueBlockOf({ status: "COMPLETED", canStart: false }, false, false)).toBe("unavailable");
    expect(reportIssueBlockOf({ status: "PENDING", canStart: true }, false, false)).toBe("unavailable");
    expect(reportIssueBlockOf(working, true, true)).toBe("open");
    expect(reportIssueBlockOf(working, false, true)).toBe("unsaved");
    expect(reportIssueBlockOf(working, false, false)).toBeNull();
  });
});

describe("question issue line", () => {
  it("offers withdrawal while the issue waits for the host", () => {
    const html = renderToStaticMarkup(<LocaleProvider>
      <QuestionIssueLine issue={issue("q1", "OPEN")} onWithdraw={vi.fn()} /></LocaleProvider>);
    expect(html).toContain(EXAMINER_WORK_TEXT_VI.ISSUE_PENDING_LINE);
    expect(html).toContain(EXAMINER_WORK_TEXT_VI.ISSUE_WITHDRAW);
    expect(html).toContain("Audio chỉ có tiếng rè");
  });

  it("shows the host's guidance once resolved, without withdrawal", () => {
    const html = renderToStaticMarkup(<LocaleProvider>
      <QuestionIssueLine issue={issue("q1", "RESOLVED", undefined, "Đã tải lại audio")} onWithdraw={vi.fn()} />
    </LocaleProvider>);
    expect(html).toContain(EXAMINER_WORK_TEXT_VI.ISSUE_RESOLVED_LINE);
    expect(html).toContain("Đã tải lại audio");
    expect(html).not.toContain(`>${EXAMINER_WORK_TEXT_VI.ISSUE_WITHDRAW}<`);
  });
});

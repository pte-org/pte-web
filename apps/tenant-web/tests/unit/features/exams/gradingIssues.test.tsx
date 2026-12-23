import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { HostGradingIssueResponse } from "@pte/api-client";
import { filterGradingIssues } from "@/features/exams/utils/gradingIssues";
import { GRADING_ISSUE_VI } from "@/features/exams/messages/gradingIssues";

const openIssue = { issuePublicId: "i1", status: "OPEN", studentName: "Nguyen A", description: "No sound" };
vi.mock("@/features/exams/api/gradingIssues", () => ({
  useHostGradingIssues: () => ({ data: [openIssue, { ...openIssue, issuePublicId: "i2", status: "RESOLVED" }] }),
}));
vi.mock("@/features/proctor/api", () => ({ useIncidentsList: () => ({ data: { meta: { totalElements: 0 } } }) }));
vi.mock("@/features/proctor/components/IncidentListView", () => ({ IncidentListView: () => <div>proctor-list</div> }));
vi.mock("@/features/exams/components/GradingIssueSection", () => ({ GradingIssueSection: () => <div>examiner-list</div> }));

const row = (status: HostGradingIssueResponse["status"], studentName: string, description: string): HostGradingIssueResponse => ({
  issuePublicId: `${status}-${studentName}`, attemptPublicId: "a", answerPublicId: "q", studentPublicId: "s", studentName,
  questionNumber: 3, examinerPublicId: "e", type: "OTHER", description, status, reportedAt: "2026-12-23T07:00:00Z",
  resolvedAt: null, resolution: null,
});

describe("host grading issues", () => {
  const rows = [row("OPEN", "Nguyen A", "No sound"), row("RESOLVED", "Tran B", "Blank image"),
    row("WITHDRAWN", "Le C", "Reported by mistake")];

  it("filters by status, with ALL keeping every row", () => {
    expect(filterGradingIssues(rows, "OPEN", "").map((r) => r.studentName)).toEqual(["Nguyen A"]);
    expect(filterGradingIssues(rows, "WITHDRAWN", "").map((r) => r.studentName)).toEqual(["Le C"]);
    expect(filterGradingIssues(rows, "ALL", "")).toHaveLength(3);
  });

  it("searches student names and descriptions, case ignored", () => {
    expect(filterGradingIssues(rows, "ALL", "tran").map((r) => r.studentName)).toEqual(["Tran B"]);
    expect(filterGradingIssues(rows, "ALL", "MISTAKE").map((r) => r.studentName)).toEqual(["Le C"]);
  });

  it("splits the incidents tab into proctor and examiner sections, opening the one with open items", async () => {
    const { ExamIncidentsTab } = await import("@/features/exams/components/ExamIncidentsTab");
    const html = renderToStaticMarkup(<LocaleProvider><ExamIncidentsTab sessionPublicId="s" /></LocaleProvider>);
    expect(html).toContain(GRADING_ISSUE_VI.proctorSection);
    expect(html).toContain(GRADING_ISSUE_VI.examinerSection);
    expect(html).toContain("0 đang mở");
    expect(html).toContain("1 đang mở");
    expect(html).toContain("examiner-list");
    expect(html).not.toContain("proctor-list");
    expect(html).not.toContain("Các báo cáo của giám thị");
  });
});

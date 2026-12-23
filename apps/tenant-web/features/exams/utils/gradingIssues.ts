import type { ExaminerGradingIssueStatus, HostGradingIssueResponse } from "@pte/api-client";

export type StatusFilter = ExaminerGradingIssueStatus | "ALL";

/** The host's status filter, "Đang mở" first because it is the default. */
export const STATUS_FILTERS: readonly StatusFilter[] = ["OPEN", "RESOLVED", "WITHDRAWN", "ALL"];

/** Rows of the given status whose student name or description contains the search text, case ignored. */
export function filterGradingIssues(
  rows: readonly HostGradingIssueResponse[], status: StatusFilter, search: string,
): HostGradingIssueResponse[] {
  const needle = search.trim().toLowerCase();
  return rows.filter((row) => (status === "ALL" || row.status === status)
    && (!needle || (row.studentName ?? "").toLowerCase().includes(needle)
      || row.description.toLowerCase().includes(needle)));
}

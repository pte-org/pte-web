"use client";

import { useMemo, useState, type ReactElement } from "react";
import type { ExaminerGradingIssueStatus, HostGradingIssueResponse, UserResponse } from "@pte/api-client";
import { Button, DataTable, ErrorState, Select, StatusBadge, type DataTableColumn } from "@pte/ui";
import { useExaminerIssueOptions } from "@/features/examiner/hooks/useExaminerWorkText";
import { useActiveExaminers } from "../api";
import { useGradingIssueText } from "../hooks/useGradingIssueText";
import { ResolveGradingIssueDialog } from "./ResolveGradingIssueDialog";
import { filterGradingIssues, STATUS_FILTERS, type StatusFilter } from "../utils/gradingIssues";
import type { UseQueryResult } from "@tanstack/react-query";

const EMPTY_USERS: UserResponse[] = [];

const examinerName = (examiner: UserResponse | undefined): string | null =>
  examiner ? examiner.fullName?.trim() || examiner.email || examiner.username : null;

interface GradingIssueSectionProps {
  sessionPublicId: string;
  /** Loaded by the tab, which also counts the open issues for the section title. */
  issuesQuery: UseQueryResult<HostGradingIssueResponse[]>;
}

/**
 * The examiner half of the host's "Sự cố" tab: every grading issue of the exam, open ones first by default. "Xử lý"
 * opens the issue so the host can write guidance and unlock the question for the examiner.
 */
export const GradingIssueSection = ({ sessionPublicId, issuesQuery }: GradingIssueSectionProps): ReactElement => {
  const text = useGradingIssueText();
  const typeOptions = useExaminerIssueOptions();
  const examiners = useActiveExaminers().data ?? EMPTY_USERS;
  const [status, setStatus] = useState<StatusFilter>("OPEN");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<HostGradingIssueResponse | null>(null);

  const nameOf = (examinerPublicId: string): string =>
    examinerName(examiners.find((examiner) => examiner.publicId === examinerPublicId)) ?? text.unknownExaminer;
  const typeLabel = (row: HostGradingIssueResponse): string =>
    typeOptions.find((option) => option.value === row.type)?.label ?? row.type;
  const statusLabel: Record<ExaminerGradingIssueStatus, { label: string; variant: "warning" | "success" | "neutral" }> = {
    OPEN: { label: text.statusOpen, variant: "warning" },
    RESOLVED: { label: text.statusResolved, variant: "success" },
    WITHDRAWN: { label: text.statusWithdrawn, variant: "neutral" },
  };
  const filterLabel: Record<StatusFilter, string> = {
    OPEN: text.filterOpen, RESOLVED: text.filterResolved, WITHDRAWN: text.filterWithdrawn, ALL: text.filterAll,
  };

  const rows = useMemo(() => filterGradingIssues(issuesQuery.data ?? [], status, search),
    [issuesQuery.data, status, search]);

  const columns: DataTableColumn<HostGradingIssueResponse>[] = [
    { key: "student", header: text.colStudent, cell: (row) =>
      <span className="font-medium text-[var(--ink-primary)]">{row.studentName ?? text.unknownStudent}</span> },
    { key: "question", header: text.colQuestion, cell: (row) =>
      <span className="tabular-nums">{row.questionNumber ?? "—"}</span> },
    { key: "examiner", header: text.colExaminer, cell: (row) => <span className="text-xs">{nameOf(row.examinerPublicId)}</span> },
    { key: "type", header: text.colTypeDescription, cell: (row) => (
      <div className="max-w-md">
        <div className="text-sm text-[var(--ink-primary)]">{typeLabel(row)}</div>
        <div className="truncate text-xs text-[var(--ink-muted)]" title={row.description}>“{row.description}”</div>
      </div>) },
    { key: "status", header: text.colStatus, cell: (row) =>
      <StatusBadge label={statusLabel[row.status].label} variant={statusLabel[row.status].variant} /> },
  ];

  if (issuesQuery.isError) {
    return <ErrorState title={text.loadError} action={
      <Button variant="secondary" size="sm" onClick={() => void issuesQuery.refetch()}>{text.retry}</Button>} />;
  }

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.issuePublicId}
        isLoading={issuesQuery.isLoading}
        emptyTitle={text.empty}
        rowActions={(row) => (
          <Button variant={row.status === "OPEN" ? "primary" : "secondary"} size="sm" className="whitespace-nowrap"
            onClick={() => setSelected(row)}>
            {row.status === "OPEN" ? text.resolveButton : text.viewButton}
          </Button>
        )}
        clientSideFiltering={false}
        clientSideSorting={false}
        clientSidePagination={false}
        showSearch
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={text.searchPlaceholder}
        searchAriaLabel={text.searchPlaceholder}
        filters={
          <Select aria-label={text.filterLabel} value={status}
            options={STATUS_FILTERS.map((value) => ({ value, label: filterLabel[value] }))}
            onChange={(event) => {
              const next = STATUS_FILTERS.find((value) => value === event.target.value);
              if (next) setStatus(next);
            }} />
        }
      />
      {selected && <ResolveGradingIssueDialog key={selected.issuePublicId} sessionPublicId={sessionPublicId}
        issue={selected} examinerName={nameOf(selected.examinerPublicId)} onClose={() => setSelected(null)} />}
    </>
  );
};

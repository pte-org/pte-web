"use client";

import type { ReactElement } from "react";
import { Pagination } from "@pte/ui";
import type { ExaminerWorkspaceText } from "../hooks/useExaminerWorkspaceText";

export interface ExaminerListFooterProps {
  text: ExaminerWorkspaceText;
  totalItems: number;
  /** Zero-based, as the API pages. */
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const ExaminerListFooter = ({
  text,
  totalItems,
  currentPage,
  totalPages,
  onPageChange,
}: ExaminerListFooterProps): ReactElement => (
  <div className="flex flex-col gap-3 text-sm text-[var(--table-muted-text)] sm:flex-row sm:items-center sm:justify-between">
    <span className="tabular-nums">{text.format("totalRecords", { total: totalItems })}</span>
    {totalPages > 1 && (
      <Pagination
        currentPage={currentPage + 1}
        totalPages={totalPages}
        onPageChange={(page) => onPageChange(page - 1)}
        sideLayout="icon"
        grouped
        className="!mx-0 !w-auto !justify-end gap-1"
      />
    )}
  </div>
);

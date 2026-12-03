"use client";

import type { ReactElement } from "react";
import { PageHeader } from "@pte/ui";
import { useExaminerQueue } from "./api";
import { ExaminerOverviewPanel } from "./components/ExaminerOverviewPanel";
import { OVERVIEW_ATTEMPT_LIMIT } from "./constants";
import { useExaminerWorkspaceText } from "./hooks/useExaminerWorkspaceText";

const OVERVIEW_LIST = { page: 0, size: OVERVIEW_ATTEMPT_LIMIT, sort: "ASSIGNED_ASC" } as const;

export const ExaminerOverviewView = (): ReactElement => {
  const text = useExaminerWorkspaceText();
  const inProgress = useExaminerQueue({ status: "IN_PROGRESS", ...OVERVIEW_LIST });
  const pending = useExaminerQueue({ status: "PENDING", ...OVERVIEW_LIST });

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader title={text.overviewTitle} />
      <ExaminerOverviewPanel title={text.overviewInProgressTitle} empty={text.overviewInProgressEmpty} query={inProgress} />
      <ExaminerOverviewPanel title={text.overviewPendingTitle} empty={text.overviewPendingEmpty} query={pending} />
    </div>
  );
};

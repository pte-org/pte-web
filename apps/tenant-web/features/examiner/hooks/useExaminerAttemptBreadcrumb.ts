"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { ExaminerAttemptDetailResponse } from "@pte/api-client";
import { useDashboardBreadcrumbLabel, useLocale } from "@pte/ui";
import { examinerAttemptBackHref, examinerQueueBackHref } from "../constants";
import { formatAttemptNumber } from "../utils/attemptLabels";
import { useExaminerWorkspaceText } from "./useExaminerWorkspaceText";

/** Queue, then the session's attempt list, then this attempt: the way back from the marking page. */
export function useExaminerAttemptBreadcrumb(
  sessionPublicId: string,
  attemptPublicId: string,
  attempt: Pick<ExaminerAttemptDetailResponse, "sessionName" | "attemptOrdinal"> | undefined,
): void {
  const pathname = usePathname();
  const listQuery = useSearchParams()?.get("list");
  const { t } = useLocale();
  const text = useExaminerWorkspaceText();
  const details = t("common.breadcrumbDetails", "Details");
  const queueQuery = new URLSearchParams(listQuery ?? "").get("from");

  useDashboardBreadcrumbLabel(
    pathname ?? "",
    attempt
      ? formatAttemptNumber(text.attemptLabel, { attemptPublicId, attemptOrdinal: attempt.attemptOrdinal })
      : details,
    [
      {
        label: attempt?.sessionName ? text.format("sessionBreadcrumb", { name: attempt.sessionName }) : details,
        href: examinerAttemptBackHref(sessionPublicId, listQuery),
      },
    ],
    queueQuery ? examinerQueueBackHref(queueQuery) : undefined,
  );
}

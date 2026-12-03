"use client";

import type { ReactElement } from "react";
import type { ExaminerQueueItemResponse } from "@pte/api-client";
import { Badge } from "@pte/ui";
import type { ExaminerWorkspaceText } from "../hooks/useExaminerWorkspaceText";

export const ExaminerWorkStatusBadge = ({
  status,
  text,
}: {
  status: ExaminerQueueItemResponse["status"];
  text: ExaminerWorkspaceText;
}): ReactElement => {
  if (status === "PENDING") return <Badge variant="neutral">{text.statusPending}</Badge>;
  if (status === "IN_PROGRESS") return <Badge variant="warning">{text.statusInProgress}</Badge>;
  return <Badge variant="success">{text.statusCompleted}</Badge>;
};

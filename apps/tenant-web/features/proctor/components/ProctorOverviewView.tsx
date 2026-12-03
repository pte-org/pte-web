"use client";

import { useCallback, type ReactElement } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@pte/ui";
import { useAssignedProctorSessions, useProctorWorkspaceOverview } from "../api";
import { TODAY_SESSION_LIMIT } from "../constants";
import { useClientTimezone, useMidnightBoundaryRefresh } from "../hooks/useClientTimezone";
import { useProctorWorkspaceText } from "../hooks/useProctorWorkspaceText";
import { PROCTOR_QUERY_KEYS } from "../queryKeys";
import { ProctorPrioritySessions } from "./ProctorPrioritySessions";

export const ProctorOverviewView = (): ReactElement => {
  const queryClient = useQueryClient();
  const text = useProctorWorkspaceText();
  const { timezone, isResolved } = useClientTimezone();
  const overviewQuery = useProctorWorkspaceOverview(timezone);
  const todayQuery = useAssignedProctorSessions({ scope: "TODAY", size: TODAY_SESSION_LIMIT, timezone });
  const handleMidnight = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: PROCTOR_QUERY_KEYS.all });
  }, [queryClient]);

  useMidnightBoundaryRefresh({
    dayEnd: overviewQuery.data?.dayEnd,
    timezone,
    onMidnight: handleMidnight,
  });

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader title={text.overviewTitle} />
      <ProctorPrioritySessions
        priority={{
          sessions: overviewQuery.data?.prioritySessions ?? [],
          isLoading: overviewQuery.isLoading || !isResolved,
          isError: overviewQuery.isError,
          onRetry: () => void overviewQuery.refetch(),
        }}
        today={{
          sessions: todayQuery.data?.data ?? [],
          isLoading: todayQuery.isLoading || !isResolved,
          isError: todayQuery.isError,
          onRetry: () => void todayQuery.refetch(),
        }}
        timezone={overviewQuery.data?.timezone ?? timezone ?? undefined}
      />
    </div>
  );
};

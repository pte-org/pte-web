"use client";

import {
  getHostDashboard,
  type DashboardCompareMode,
  type HostDashboardResponse,
} from "@pte/api-client";
import type { DateRangeValue } from "@pte/ui";
import { keepPreviousData, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { HOST_DASHBOARD_QUERY_KEY, HOST_DASHBOARD_STALE_TIME_MS } from "./constants";

/**
 * The only request behind the overview: one aggregate with independent sections, for the selected
 * period. The previous period's data stays on screen while a new period loads, so changing the
 * filter never blanks the page. Failures are shown through the user-facing error helper by the
 * view, never as raw messages; no automatic retry so the error state appears at once and the retry
 * button is the single way to ask again.
 */
export function useHostDashboard(
  range: DateRangeValue,
  compare: DashboardCompareMode = "previous",
): UseQueryResult<HostDashboardResponse> {
  return useQuery({
    queryKey: [...HOST_DASHBOARD_QUERY_KEY, range.from, range.to, compare],
    queryFn: () => getHostDashboard(apiClient, { from: range.from, to: range.to }, compare),
    staleTime: HOST_DASHBOARD_STALE_TIME_MS,
    placeholderData: keepPreviousData,
    retry: false,
  });
}

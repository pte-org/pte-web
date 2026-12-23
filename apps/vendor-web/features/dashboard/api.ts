"use client";

import {
  getAdminDashboard,
  type AdminDashboardResponse,
  type DashboardCompareMode,
} from "@pte/api-client";
import type { DateRangeValue } from "@pte/ui";
import { keepPreviousData, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { ADMIN_DASHBOARD_QUERY_KEY, ADMIN_DASHBOARD_STALE_TIME_MS } from "./constants";

/**
 * The only request behind the platform admin overview: one aggregate with independent sections,
 * for the selected period. The previous period stays on screen while a new one loads. Failures are
 * shown through the error state by the view; no automatic retry so the error state appears
 * immediately and retry is explicit.
 */
export function useAdminDashboard(
  range: DateRangeValue,
  compare: DashboardCompareMode = "previous",
): UseQueryResult<AdminDashboardResponse> {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, range.from, range.to, compare],
    queryFn: () => getAdminDashboard(apiClient, { from: range.from, to: range.to }, compare),
    staleTime: ADMIN_DASHBOARD_STALE_TIME_MS,
    placeholderData: keepPreviousData,
    retry: false,
  });
}

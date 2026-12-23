import type { ApiClient } from "../../client/client";
import type {
  AdminDashboardResponse,
  DashboardCompareMode,
  DashboardWindowDays,
  DashboardWindowFilter,
  ExamGradingStatusResponse,
  HostDashboardResponse,
} from "../../types/dashboard";

export const DASHBOARD_ENDPOINTS = {
  host: "/api/v1/dashboard/host",
  hostExamGrading: "/api/v1/dashboard/host/exam-grading",
  admin: "/api/v1/dashboard/admin",
} as const;

/** Rolling windows the backend accepts; any other value is rejected with a 400. */
export const DASHBOARD_WINDOW_OPTIONS = [7, 30, 90] as const satisfies readonly DashboardWindowDays[];

/** The window the backend applies when no window is sent. */
export const DEFAULT_DASHBOARD_WINDOW_DAYS: DashboardWindowDays = 30;

/** Longest explicit `from..to` range the backend accepts, in inclusive days (one leap year). */
export const DASHBOARD_MAX_RANGE_DAYS = 366;

/**
 * Builds the query: `?windowDays=` for a preset, `?from=&to=` for a range, nothing when no window
 * is requested (the backend default applies). Never both, which the backend would reject.
 */
function withWindow(
  path: string,
  window?: DashboardWindowFilter,
  compare?: DashboardCompareMode,
): string {
  const params = new URLSearchParams();
  // Anything that is not a range object goes out verbatim as windowDays: the backend owns validation.
  if (typeof window === "object" && window !== null) {
    params.set("from", window.from);
    params.set("to", window.to);
  } else if (window !== undefined) {
    params.set("windowDays", String(window));
  }
  // The previous period is the backend default, so it is never sent.
  if (compare !== undefined && compare !== "previous") params.set("compare", compare);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

/** Host (tenant) overview aggregate; HOST_ADMIN only. Returns the unwrapped payload. */
export function getHostDashboard(
  client: ApiClient,
  window?: DashboardWindowFilter,
  compare?: DashboardCompareMode,
): Promise<HostDashboardResponse> {
  return client.request<HostDashboardResponse>(
    withWindow(DASHBOARD_ENDPOINTS.host, window, compare),
  );
}

/** The host's exams that still have grading or publishing work, each with its stage; HOST_ADMIN only. */
export function getHostExamGrading(client: ApiClient): Promise<ExamGradingStatusResponse[]> {
  return client.request<ExamGradingStatusResponse[]>(DASHBOARD_ENDPOINTS.hostExamGrading);
}

/** Platform admin overview aggregate; sections the caller may not see arrive as `FORBIDDEN`. */
export function getAdminDashboard(
  client: ApiClient,
  window?: DashboardWindowFilter,
  compare?: DashboardCompareMode,
): Promise<AdminDashboardResponse> {
  return client.request<AdminDashboardResponse>(
    withWindow(DASHBOARD_ENDPOINTS.admin, window, compare),
  );
}

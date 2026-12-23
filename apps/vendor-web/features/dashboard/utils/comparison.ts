import type { DashboardMeta } from "@pte/api-client";
import type { AdminDashboardText } from "../hooks/useAdminDashboardText";

/** "vs previous 30 days" or "vs the same period last year", following the comparison the backend applied. */
export function comparisonPeriodLabel(
  meta: DashboardMeta,
  text: Pick<AdminDashboardText, "messages" | "format">,
): string {
  return meta.compare === "SAME_PERIOD_LAST_YEAR"
    ? text.messages.changePeriodYear
    : text.format("changePeriod", { days: meta.windowDays });
}

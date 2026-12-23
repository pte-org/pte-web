import type { BadgeVariant } from "@pte/ui";
import type { QuestionStatus, TenantStatusResponse } from "@pte/api-client";

/** Single cache identity of the platform admin dashboard. */
export const ADMIN_DASHBOARD_QUERY_KEY = ["adminDashboard"] as const;

/** URL parameters holding the dashboard period, so a filtered view survives reloads and can be shared. */
export const DASHBOARD_RANGE_PARAMS = { from: "from", to: "to", compare: "compare" } as const;

/** `?compare=` value of the same-period-last-year comparison; its absence means the previous period. */
export const DASHBOARD_COMPARE_YEAR = "year";

/** Session-storage names of the overview state kept while visiting other pages in the same tab. */
export const DASHBOARD_PERIOD_MEMORY_KEY = "period";
export const DASHBOARD_ANALYSIS_MEMORY_KEY = "analysis";
export const DASHBOARD_ANALYSIS_STATES = ["collapsed", "expanded"] as const;
export type DashboardAnalysisState = (typeof DASHBOARD_ANALYSIS_STATES)[number];

/** Period shown when the URL names none: the last 30 days, today included. */
export const DASHBOARD_DEFAULT_RANGE_DAYS = 30;

/** One-click periods next to the date picker, in days ending today. */
export const DASHBOARD_RANGE_PRESET_DAYS = [7, 30, 90] as const;

/** Server aggregates are cached for 60 seconds (admin TTL). */
export const ADMIN_DASHBOARD_STALE_TIME_MS = 60_000;

export const PERCENT_SCALE = 100;

/** Provinces listed one by one in the geographic panel; the rest are summed into one line. */
export const PROVINCE_DISPLAY_LIMIT = 8;

export const ADMIN_DASHBOARD_ROUTES = {
  tenants: "/admin/tenants",
  applications: "/admin/applications",
  supportTickets: "/admin/support-tickets",
  licenses: "/admin/license-codes",
  subscriptions: "/admin/license-codes",
  licenseCodes: "/admin/license-codes",
  plans: "/admin/plans",
  questions: "/admin/questions",
  platformUsers: "/admin/platform-users",
  applicationDetail: (id: string): string => `/admin/applications/${id}`,
  ticketDetail: (id: string): string => `/admin/support-tickets/${id}`,
  tenantDetail: (id: string): string => `/admin/tenants/${id}`,
} as const;

export const TENANT_STATUS_BADGE_VARIANT: Record<TenantStatusResponse, BadgeVariant> = {
  PENDING: "warning",
  REJECTED: "danger",
  ACTIVE: "success",
  SUSPENDED: "danger",
};

export const TENANCY_STATUS_BADGE_VARIANT: Record<string, BadgeVariant> = {
  ACTIVE: "success",
  SUSPENDED: "danger",
  active: "success",
  suspended: "danger",
  expiring: "warning",
  expired: "neutral",
  pending: "warning",
};

export const DASHBOARD_GRID_CLASS = "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12";
export const DASHBOARD_TWO_COLUMN_GRID_CLASS = "grid grid-cols-1 gap-5 md:grid-cols-2";
export const DASHBOARD_SINGLE_COLUMN_GRID_CLASS = "grid grid-cols-1 gap-5";

/**
 * Colour of each question status card, from the shared tint/action tokens (same family as `Badge`):
 * draft is work in progress (sky), pending needs a reviewer (cream), approved is usable stock (mint),
 * archived is out of circulation (neutral).
 */
export const QUESTION_STATUS_TONE: Record<
  QuestionStatus,
  { card: string; dot: string; value: string }
> = {
  DRAFT: {
    card: "border-[var(--sky-action)]/25 bg-[var(--sky-tint)]",
    dot: "bg-[var(--sky-action)]",
    value: "text-[var(--sky-action)]",
  },
  PENDING_APPROVAL: {
    card: "border-[var(--cream-action)]/25 bg-[var(--cream-tint)]",
    dot: "bg-[var(--cream-action)]",
    value: "text-[var(--cream-action)]",
  },
  APPROVED: {
    card: "border-[var(--mint-action)]/25 bg-[var(--mint-tint)]",
    dot: "bg-[var(--mint-action)]",
    value: "text-[var(--mint-action)]",
  },
  ARCHIVED: {
    card: "border-[var(--shell-border)] bg-[var(--surface-subtle)]",
    dot: "bg-[var(--ink-muted)]",
    value: "text-[var(--ink-secondary)]",
  },
};

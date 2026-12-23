import type { AdminDashboardResponse } from "@pte/api-client";
import type { Locale } from "@pte/ui";
import { ADMIN_DASHBOARD_ROUTES } from "../constants";
import type { KpiViewModel } from "../types";
import { formatNumber } from "./format";
import { sectionAvailability, sectionData } from "./sections";
import { buildDelta } from "./trend";

export function buildAdminKpis(dashboard: AdminDashboardResponse, locale: Locale): KpiViewModel[] {
  const tenants = sectionData(dashboard.tenants);
  const applications = sectionData(dashboard.applications);
  const subscriptions = sectionData(dashboard.subscriptions);

  const cards: KpiViewModel[] = [];

  // Card 1: Total Tenants
  if (sectionAvailability(dashboard.tenants) !== "forbidden") {
    cards.push(
      tenants
        ? {
            key: "totalTenants",
            state: "ready",
            labelKey: "kpiTotalTenants",
            value: formatNumber(tenants.total, locale),
            delta: buildDelta(tenants.newInWindow, locale),
            noteKey: "kpiNewTenantsNote",
            noteValues: { count: formatNumber(tenants.newInWindow.current, locale) },
            href: ADMIN_DASHBOARD_ROUTES.tenants,
          }
        : {
            key: "totalTenants",
            state: "unavailable",
            labelKey: "kpiTotalTenants",
            href: ADMIN_DASHBOARD_ROUTES.tenants,
          },
    );
  }

  // Card 2: Pending Applications (onboarding backlog; trend = applications received in the period)
  if (sectionAvailability(dashboard.applications) !== "forbidden") {
    cards.push(
      applications
        ? {
            key: "pendingApplications",
            state: "ready",
            labelKey: "kpiPendingApplications",
            value: formatNumber(applications.pending, locale),
            delta: buildDelta(applications.receivedInWindow, locale),
            noteKey: "kpiPendingApplicationsNote",
            noteValues: { count: formatNumber(applications.receivedInWindow.current, locale) },
            href: ADMIN_DASHBOARD_ROUTES.applications,
          }
        : {
            key: "pendingApplications",
            state: "unavailable",
            labelKey: "kpiPendingApplications",
            href: ADMIN_DASHBOARD_ROUTES.applications,
          },
    );
  }

  // Card 3: Active Subscriptions (commercial reach; trend = subscriptions activated in the period)
  if (sectionAvailability(dashboard.subscriptions) !== "forbidden") {
    cards.push(
      subscriptions
        ? {
            key: "activeSubscriptions",
            state: "ready",
            labelKey: "kpiActiveSubscriptions",
            value: formatNumber(subscriptions.active, locale),
            delta: buildDelta(subscriptions.activatedInWindow, locale),
            noteKey: "kpiActiveSubscriptionsNote",
            noteValues: { count: formatNumber(subscriptions.activatedInWindow.current, locale) },
            href: ADMIN_DASHBOARD_ROUTES.subscriptions,
          }
        : {
            key: "activeSubscriptions",
            state: "unavailable",
            labelKey: "kpiActiveSubscriptions",
            href: ADMIN_DASHBOARD_ROUTES.subscriptions,
          },
    );
  }

  // Card 4: Expiring Subscriptions
  if (sectionAvailability(dashboard.subscriptions) !== "forbidden") {
    cards.push(
      subscriptions
        ? {
            key: "expiringSubscriptions",
            state: "ready",
            labelKey: "kpiExpiringSubscriptions",
            value: formatNumber(subscriptions.expiringSoon, locale),
            // A point-in-time count with no history: comparing it with activations would mislabel the trend.
            delta: null,
            noteKey: "kpiExpiringSubscriptionsNote",
            noteValues: {
              days: subscriptions.expiringSoonDays,
            },
            href: ADMIN_DASHBOARD_ROUTES.subscriptions,
          }
        : {
            key: "expiringSubscriptions",
            state: "unavailable",
            labelKey: "kpiExpiringSubscriptions",
            href: ADMIN_DASHBOARD_ROUTES.subscriptions,
          },
    );
  }

  return cards;
}

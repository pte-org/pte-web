import type {
  AdminDashboardMessages,
  AdminDashboardMessageKey,
} from "../messages/en";
import type {
  AdminTenantsData,
  MonthlyAmount,
  MonthlyPoint,
} from "@pte/api-client";
import type { ChartTone, Locale, StatusDonutItem, TrendChartDatum } from "@pte/ui";
import { formatMonthLabel } from "./format";

export const TENANT_GROWTH_SERIES_KEY = "newTenants";
export const REVENUE_SERIES_KEY = "revenue";

export function buildGrowthSeries(
  monthlyCreated: readonly MonthlyPoint[] | undefined | null,
  locale: Locale,
): TrendChartDatum[] {
  if (!monthlyCreated || monthlyCreated.length === 0) return [];
  return monthlyCreated.map((point) => ({
    label: formatMonthLabel(point.month, locale),
    partial: point.partial,
    [TENANT_GROWTH_SERIES_KEY]: point.count,
  }));
}

export function buildStatusDonutSlices(
  tenants: AdminTenantsData | undefined | null,
  messages: AdminDashboardMessages,
): StatusDonutItem[] {
  if (!tenants) return [];
  const slices: StatusDonutItem[] = [];

  if (tenants.active > 0) {
    slices.push({
      key: "active",
      label: messages.statusActive,
      value: tenants.active,
      tone: "success",
    });
  }
  if (tenants.suspended > 0) {
    slices.push({
      key: "suspended",
      label: messages.statusSuspended,
      value: tenants.suspended,
      tone: "danger",
    });
  }

  const remainder = tenants.total - (tenants.active + tenants.suspended);
  if (remainder > 0) {
    slices.push({
      key: "pending",
      label: messages.statusPending,
      value: remainder,
      tone: "warning",
    });
  }

  return slices;
}

/** Preferred colour per organization type; a type whose colour is taken gets the next free one. */
const ORG_TYPE_TONES: Record<string, ChartTone> = {
  UNIVERSITY: "brand",
  COLLEGE: "brand",
  ACADEMY: "brand",
  SCHOOL: "info",
  LANGUAGE_CENTER: "success",
  TRAINING_CENTER: "warning",
  CENTER: "warning",
  ENTERPRISE: "danger",
  CORPORATION: "danger",
  CORPORATE: "danger",
  OTHER: "neutral",
};

/** Order in which free colours are handed out; neutral last, so grey only appears when nothing else is left. */
const TONE_ORDER: readonly ChartTone[] = ["brand", "info", "success", "warning", "danger", "neutral"];

/**
 * Registration stores types as "language-center", older rows as "LANGUAGE_CENTER" or "SCHOOL": one key for
 * both spellings, so a type is never split into two slices and always finds its label.
 */
export function normalizeOrgType(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s-]+/g, "_");
}

export function buildOrgTypeDonutSlices(
  byOrgType: Record<string, number> | undefined | null,
  messages: AdminDashboardMessages,
): StatusDonutItem[] {
  if (!byOrgType) return [];
  const merged = new Map<string, number>();
  for (const [raw, count] of Object.entries(byOrgType)) {
    if (count > 0) merged.set(normalizeOrgType(raw), (merged.get(normalizeOrgType(raw)) ?? 0) + count);
  }
  const used = new Set<ChartTone>();
  // Largest first, so the biggest types keep their preferred colour when two prefer the same one.
  return [...merged.entries()]
    .sort(([, a], [, b]) => b - a)
    .map(([typeKey, count]) => {
      const preferred = ORG_TYPE_TONES[typeKey];
      const tone =
        preferred && !used.has(preferred) ? preferred : (TONE_ORDER.find((t) => !used.has(t)) ?? "neutral");
      used.add(tone);
      const messageKey = `orgType${typeKey}` as AdminDashboardMessageKey;
      return { key: typeKey, label: messages[messageKey] ?? typeKey, value: count, tone };
    });
}

export function buildRevenueSeries(
  monthly: readonly MonthlyAmount[] | undefined | null,
  locale: Locale,
): TrendChartDatum[] {
  if (!monthly || monthly.length === 0) return [];
  return monthly.map((point) => ({
    label: formatMonthLabel(point.month, locale),
    partial: point.partial,
    [REVENUE_SERIES_KEY]: point.amount,
  }));
}

"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DASHBOARD_MAX_RANGE_DAYS, type DashboardCompareMode } from "@pte/api-client";
import {
  calendarDate,
  lastDaysRange,
  normalizeDateRange,
  useRememberedSnapshot,
  type DateRangeValue,
} from "@pte/ui";
import {
  DASHBOARD_COMPARE_YEAR,
  DASHBOARD_DEFAULT_RANGE_DAYS,
  DASHBOARD_PERIOD_MEMORY_KEY,
  DASHBOARD_RANGE_PARAMS,
} from "../constants";

export interface DashboardDateRange {
  range: DateRangeValue;
  compare: DashboardCompareMode;
  setRange: (next: DateRangeValue) => void;
  setCompare: (next: DashboardCompareMode) => void;
}

interface DashboardPeriod {
  from: string;
  to: string;
  compare: DashboardCompareMode;
}

/**
 * The dashboard period and its comparison live in the URL (`?from=&to=&compare=year`), so a reload or a
 * shared link shows the same figures. Leaving the page and coming back through the menu (a URL without a
 * period) restores the period last used in this browser tab; a link that names a period always wins.
 * Hand-edited values are normalised (real dates, not in the future, at most one leap year) before they
 * reach the API, which would otherwise answer 400.
 */
export function useDashboardDateRange(): DashboardDateRange {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const today = calendarDate(new Date());

  const options = useMemo(
    () => ({
      today,
      maxDays: DASHBOARD_MAX_RANGE_DAYS,
      fallback: lastDaysRange(new Date(), DASHBOARD_DEFAULT_RANGE_DAYS),
    }),
    [today],
  );
  const from = searchParams.get(DASHBOARD_RANGE_PARAMS.from);
  const to = searchParams.get(DASHBOARD_RANGE_PARAMS.to);
  const rawCompare = searchParams.get(DASHBOARD_RANGE_PARAMS.compare);
  const range = useMemo(() => normalizeDateRange({ from, to }, options), [from, to, options]);
  const compare: DashboardCompareMode = rawCompare === DASHBOARD_COMPARE_YEAR ? "year" : "previous";

  const apply = useCallback(
    (next: DashboardPeriod): void => {
      const value = normalizeDateRange(next, options);
      const params = new URLSearchParams(searchParams.toString());
      params.set(DASHBOARD_RANGE_PARAMS.from, value.from);
      params.set(DASHBOARD_RANGE_PARAMS.to, value.to);
      if (next.compare === "year")
        params.set(DASHBOARD_RANGE_PARAMS.compare, DASHBOARD_COMPARE_YEAR);
      else params.delete(DASHBOARD_RANGE_PARAMS.compare);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [options, pathname, router, searchParams],
  );
  const setRange = useCallback(
    (next: DateRangeValue): void => apply({ ...next, compare }),
    [apply, compare],
  );
  const setCompare = useCallback(
    (next: DashboardCompareMode): void => apply({ ...range, compare: next }),
    [apply, range],
  );

  const hasUrlPeriod = from !== null || to !== null;
  const snapshot = useMemo<DashboardPeriod>(() => ({ ...range, compare }), [range, compare]);
  useRememberedSnapshot(DASHBOARD_PERIOD_MEMORY_KEY, snapshot, (saved) => {
    if (hasUrlPeriod || typeof saved.from !== "string" || typeof saved.to !== "string") return;
    const savedCompare: DashboardCompareMode = saved.compare === "year" ? "year" : "previous";
    if (saved.from === range.from && saved.to === range.to && savedCompare === compare) return;
    apply({ from: saved.from, to: saved.to, compare: savedCompare });
  });

  return { range, compare, setRange, setCompare };
}

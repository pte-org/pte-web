/**
 * Shared building blocks of the overview dashboards. Mirrors the pte-api `overview` module
 * records (`DashboardSection`, `SectionStatus`, `TrendValue`, `DashboardMeta`, `MonthlyPoint`,
 * `MonthlyAmount`) field for field.
 */

/** Rolling windows the backend accepts for `?windowDays=`; any other value is rejected with 400. */
export type DashboardWindowDays = 7 | 30 | 90;

/**
 * Explicit calendar range sent as `?from=&to=`: ISO dates (`yyyy-MM-dd`), both inclusive, read in
 * Asia/Ho_Chi_Minh. The backend rejects (400 `INVALID_DASHBOARD_WINDOW`) a reversed range, a `to`
 * after today, more than 366 days, or a range mixed with `windowDays`.
 */
export interface DashboardDateRange {
  from: string;
  to: string;
}

/**
 * What trends compare the period with, sent as `?compare=`: `previous` (the default, the equally long
 * stretch right before) or `year` (the same days one year earlier, free of seasonality).
 */
export type DashboardCompareMode = "previous" | "year";

/** The comparison the backend applied, echoed in `meta.compare`. */
export type DashboardCompareBasis = "PREVIOUS_PERIOD" | "SAME_PERIOD_LAST_YEAR";

/** Either a rolling preset or an explicit range; omit it to let the backend default (30 days) apply. */
export type DashboardWindowFilter = DashboardWindowDays | DashboardDateRange;

/**
 * Outcome of computing one section. `ERROR` and `FORBIDDEN` carry `data: null` and never fail the
 * page (HTTP stays 200); `FORBIDDEN` means the caller's role may not see the section, so hide it.
 */
export type DashboardSectionStatus = "OK" | "ERROR" | "FORBIDDEN";

/**
 * One independently computed widget payload, mirroring the Java invariant "`data` is null unless
 * `status` is `OK`": narrowing on `section.status === "OK"` yields `data: T`, while `ERROR` and
 * `FORBIDDEN` always carry `data: null`. The backend runner only builds `OK` from a loaded value
 * (every loader returns a record or a list, never null), so `OK` with null data is not modelled;
 * a `T` that is itself nullable would have to say so in its own type argument.
 */
export type DashboardSection<T> =
  | { status: "OK"; data: T }
  | { status: Exclude<DashboardSectionStatus, "OK">; data: null };

/**
 * Period-over-period figure on rolling windows: `current` is `[windowStart, windowEnd)` and
 * `previous` the equally long window before it. `changePct` is computed by the backend and is
 * `null` when `previous` is zero (no honest ratio): show "new" or a dash, never a fake percentage.
 */
export interface TrendValue {
  current: number;
  previous: number;
  changePct: number | null;
}

/**
 * Response metadata. All instants are ISO-8601 strings. `zone` is the IANA zone used for the
 * calendar day and month buckets (always `Asia/Ho_Chi_Minh` today). `windowDays` is the length of
 * the window: one of the presets, or any 1..366 when `customRange` is true. Every trend compares the
 * window with `[previousStart, previousEnd)`, chosen by `compare`.
 */
export interface DashboardMeta {
  generatedAt: string;
  windowDays: number;
  windowStart: string;
  windowEnd: string;
  zone: string;
  customRange: boolean;
  compare: DashboardCompareBasis;
  previousStart: string;
  previousEnd: string;
}

/** One calendar-month bucket. `month` is `yyyy-MM`; `partial` marks the month still in progress. */
export interface MonthlyPoint {
  month: string;
  count: number;
  partial: boolean;
}

/**
 * One calendar-month amount. `amount` is a JSON number (the backend `BigDecimal`): format it with
 * `Intl.NumberFormat` for the series currency and never add amounts of different currencies.
 *
 * Precision limit: delivered as a JSON number, so it is exact only up to 2^53 and only while the
 * platform's currencies have no fractional digits (VND today, whole amounts). Before enabling a
 * currency with fractional digits the backend must switch these fields to strings (or minor
 * units) and this type must follow.
 */
export interface MonthlyAmount {
  month: string;
  amount: number;
  partial: boolean;
}

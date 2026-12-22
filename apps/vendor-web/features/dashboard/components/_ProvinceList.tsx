import type { ReactElement } from "react";
import type { DashboardProvinceCount } from "@pte/api-client";
import { ProgressBar, type Locale } from "@pte/ui";
import { formatNumber } from "../utils/format";

interface ProvinceListProps {
  rows: readonly DashboardProvinceCount[];
  total: number;
  locale: Locale;
}

/** Provinces most first, each bar scaled to all tenants (located or not). */
export const ProvinceList = ({ rows, total, locale }: ProvinceListProps): ReactElement => (
  <ul className="flex flex-col gap-3">
    {rows.map((row) => (
      <li key={row.provinceCode} className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-medium text-[var(--ink-primary)]">{row.provinceName}</span>
          <span className="tabular-nums text-[var(--ink-secondary)]">
            {formatNumber(row.count, locale)}
          </span>
        </div>
        <ProgressBar value={row.count} max={total} label={row.provinceName ?? undefined} />
      </li>
    ))}
  </ul>
);

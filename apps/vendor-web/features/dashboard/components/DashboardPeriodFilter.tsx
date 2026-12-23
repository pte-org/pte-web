"use client";

import { useMemo, type ReactElement } from "react";
import type { DashboardCompareMode } from "@pte/api-client";
import {
  DateRangeFilter,
  lastDaysRange,
  Select,
  type DateRangePreset,
  type DateRangeValue,
} from "@pte/ui";
import { DASHBOARD_RANGE_PRESET_DAYS } from "../constants";
import { useAdminDashboardText } from "../hooks/useAdminDashboardText";

interface DashboardPeriodFilterProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  compare: DashboardCompareMode;
  onCompareChange: (compare: DashboardCompareMode) => void;
}

/**
 * The period every widget of the overview is computed for (a date range plus 7/30/90-day chips) and what its
 * trends are compared with: the stretch right before, or the same days last year.
 */
export const DashboardPeriodFilter = ({
  value,
  onChange,
  compare,
  onCompareChange,
}: DashboardPeriodFilterProps): ReactElement => {
  const { messages, format } = useAdminDashboardText();
  const presets = useMemo<DateRangePreset[]>(() => {
    const now = new Date();
    return DASHBOARD_RANGE_PRESET_DAYS.map((days) => ({
      key: `last${days}`,
      label: format("filterPresetDays", { days }),
      ...lastDaysRange(now, days),
    }));
  }, [format]);

  return (
    <DateRangeFilter
      id="admin-dashboard-period"
      value={value}
      onChange={onChange}
      presets={presets}
      ariaLabel={messages.filterAriaLabel}
      placeholder={messages.filterPlaceholder}
      trailing={
        <Select
          aria-label={messages.compareLabel}
          title={messages.compareLabel}
          size="sm"
          value={compare}
          options={[
            { value: "previous", label: messages.comparePrevious },
            { value: "year", label: messages.compareYear },
          ]}
          onChange={(event) => onCompareChange(event.target.value === "year" ? "year" : "previous")}
        />
      }
    />
  );
};

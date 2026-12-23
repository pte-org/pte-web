"use client";

import { Suspense, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, DashboardLoadingState, ErrorState } from "@pte/ui";
import { useHostDashboard } from "../api";
import { useDashboardDateRange } from "../hooks/useDashboardDateRange";
import { useHostDashboardText } from "../hooks/useHostDashboardText";
import { DashboardPeriodFilter } from "./DashboardPeriodFilter";
import { HostDashboardGrid } from "./HostDashboardGrid";

/**
 * Host overview. The period lives in `?from=&to=`, read with useSearchParams, which needs a
 * Suspense boundary; it sits here so the route file stays a thin server component.
 */
export const HostDashboardView = (): ReactElement => (
  <Suspense>
    <HostDashboardContent />
  </Suspense>
);

/** A period filter, then the dashboard widgets from the single aggregate request for that period. */
const HostDashboardContent = (): ReactElement => {
  const { messages } = useHostDashboardText();
  const { range, compare, setRange, setCompare } = useDashboardDateRange();
  const { data, error, isPending, isFetching, refetch } = useHostDashboard(range, compare);
  const onRetry = (): void => {
    void refetch();
  };

  return (
    <div className="flex flex-col gap-6">
      <DashboardPeriodFilter
        value={range}
        onChange={setRange}
        compare={compare}
        onCompareChange={setCompare}
      />
      {isPending ? (
        <DashboardLoadingState variant="overview" label={messages.loadingLabel} />
      ) : data ? (
        <HostDashboardGrid dashboard={data} onRetry={onRetry} />
      ) : (
        <ErrorState
          title={messages.errorTitle}
          description={getUserFacingApiErrorMessage(error, messages.errorDescription)}
          action={
            <Button variant="danger" appearance="outline" isLoading={isFetching} onClick={onRetry}>
              {messages.retry}
            </Button>
          }
        />
      )}
    </div>
  );
};

"use client";

import { Suspense, useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, DashboardLoadingState, ErrorState } from "@pte/ui";
import { useCurrentUser } from "@/features/auth/api";
import { canManagePlatformOperations } from "@/features/auth/permissions";
import { useAdminDashboard } from "../api";
import { useDashboardDateRange } from "../hooks/useDashboardDateRange";
import { useAdminDashboardText } from "../hooks/useAdminDashboardText";
import { AcademicDashboardLayout } from "./AcademicDashboardLayout";
import { AdminDashboardGrid } from "./AdminDashboardGrid";
import { DashboardPeriodFilter } from "./DashboardPeriodFilter";
import { TenantDetailModal } from "./TenantDetailModal";

/**
 * Platform admin overview. The period lives in `?from=&to=`, read with useSearchParams, which needs
 * a Suspense boundary; it sits here so the route file stays thin.
 */
export const AdminDashboardView = (): ReactElement => (
  <Suspense>
    <AdminDashboardContent />
  </Suspense>
);

const AdminDashboardContent = (): ReactElement => {
  const { messages } = useAdminDashboardText();
  const { data: currentUser } = useCurrentUser();
  const { range, compare, setRange, setCompare } = useDashboardDateRange();
  const { data, error, isPending, isFetching, refetch } = useAdminDashboard(range, compare);
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);

  const onRetry = (): void => {
    void refetch();
  };

  const isOpsManager = canManagePlatformOperations(currentUser?.roles);

  const filter = (
    <DashboardPeriodFilter
      value={range}
      onChange={setRange}
      compare={compare}
      onCompareChange={setCompare}
    />
  );

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        {filter}
        <DashboardLoadingState variant="overview" label={messages.loadingTitle} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-6">
        {filter}
        <ErrorState
          title={messages.errorTitle}
          description={getUserFacingApiErrorMessage(error, messages.errorDescription)}
          action={
            <Button variant="danger" appearance="outline" isLoading={isFetching} onClick={onRetry}>
              {messages.retry}
            </Button>
          }
        />
      </div>
    );
  }

  // Academic roles (and legacy PLATFORM_AUTHOR) receive a compact content-only layout
  if (!isOpsManager) {
    return (
      <div className="flex flex-col gap-6">
        {filter}
        <AcademicDashboardLayout dashboard={data} onRetry={onRetry} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {filter}
      <AdminDashboardGrid dashboard={data} onRetry={onRetry} onViewTenant={setSelectedTenantId} />

      <TenantDetailModal
        tenantId={selectedTenantId}
        onClose={() => setSelectedTenantId(null)}
      />
    </div>
  );
};

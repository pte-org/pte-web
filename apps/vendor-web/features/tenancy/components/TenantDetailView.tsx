"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import {
  Alert,
  Badge,
  LoadingState,
  PageHeader,
  Tabs,
  useLocale,
  useDashboardBreadcrumbLabel,
  useRememberedState,
} from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useCurrentUser } from "@/features/auth/api";
import { isPlatformAdmin } from "@/features/auth/permissions";
import {
  TENANT_DETAIL_TEXT as RAW_TENANT_DETAIL_TEXT,
  TENANT_STATUS_LABELS as RAW_TENANT_STATUS_LABELS,
  TENANT_STATUS_VARIANT,
} from "../constants";
import { useApplicationQuery } from "../../commercialization/api";
import { useApplicationQuestionsCopy } from "../../commercialization/applicationQuestionsCopy";
import { applicationRecordOf } from "../applicationRecord";
import { ORGANIZATION_TYPE_LABELS, organizationTypeLabel } from "../organizationType";
import { useTenantInfoCopy } from "../tenantInfoCopy";
import { useTenant } from "../api";
import { TenantInfoSections } from "./TenantInfoSections";
import { TenantLoginAccountSection } from "./TenantLoginAccountSection";

interface TenantDetailViewProps {
  tenantPublicId: string;
}

export const TenantDetailView = ({ tenantPublicId }: TenantDetailViewProps): ReactElement => {
  const T = useAdminCopy(RAW_TENANT_DETAIL_TEXT);
  const organizationTypeLabels = useAdminCopy(ORGANIZATION_TYPE_LABELS);
  const tenantStatusLabels = useAdminCopy(RAW_TENANT_STATUS_LABELS);
  const { data: currentUser } = useCurrentUser();
  const canManageTenantAccount = isPlatformAdmin(currentUser?.roles);
  const tenantQuery = useTenant(tenantPublicId);
  const applicationCopy = useApplicationQuestionsCopy();
  const tenantInfoCopy = useTenantInfoCopy();
  const applicationRecord = applicationRecordOf(useApplicationQuery(tenantPublicId).data);
  const { data: tenant, isLoading } = tenantQuery;
  const pathname = usePathname();
  useDashboardBreadcrumbLabel(pathname, tenant?.name);

  const [activeSection, setActiveSection] = useRememberedState<string>("section", "tenant");
  const { t } = useLocale();

  if (isLoading) {
    return <LoadingState />;
  }

  if (tenantQuery.error || !tenant) {
    return (
      <Alert tone="error">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{getUserFacingApiErrorMessage(tenantQuery.error, T.LOAD_ERROR)}</span>
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => void tenantQuery.refetch()}
          >
            {T.RETRY}
          </button>
        </div>
      </Alert>
    );
  }

  const tabs = [
    { id: "tenant", label: t("tenant.tabs.tenant", "Tenant information") },
    ...(canManageTenantAccount ? [{ id: "admin", label: t("tenant.tabs.admin", "Administrator information") }] : []),
  ];

  // No card around the page: a header with the name, status and code, then the tabs and the details underneath.
  return (
    <div className="flex w-full flex-col gap-6">
      <PageHeader
        title={tenant.name}
        titleBadge={
          <>
            <Badge variant={TENANT_STATUS_VARIANT[tenant.status]}>{tenantStatusLabels[tenant.status]}</Badge>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
              {tenant.code}
            </span>
          </>
        }
        actions={
          applicationRecord && (
            <Link
              href={applicationRecord.href}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--control-border)] bg-[var(--surface-card)] px-4 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
            >
              {applicationCopy.VIEW_APPLICATION}<span aria-hidden="true">↗</span>
            </Link>
          )
        }
      />

      {/* One tab is no choice at all, so the tab row only appears when there is something to switch to. */}
      {tabs.length > 1 && (
        <Tabs id="tenant-detail-tabs" value={activeSection} onChange={setActiveSection} variant="minimal" items={tabs} />
      )}

      <div
        role="tabpanel"
        id={`tenant-detail-tabs-panel-${activeSection}`}
        aria-labelledby={`tenant-detail-tabs-tab-${activeSection}`}
        tabIndex={0}
        className="flex flex-col gap-5 outline-none"
      >
        {(activeSection === "tenant" || tabs.length === 1) && (
          <TenantInfoSections
            tenant={tenant}
            text={T}
            organizationType={organizationTypeLabel(tenant.organizationType, organizationTypeLabels)}
            studentsUnit={tenantInfoCopy.STUDENTS_UNIT}
            record={applicationRecord}
            applicationText={applicationCopy}
          />
        )}

        {activeSection === "admin" && canManageTenantAccount && (
          <TenantLoginAccountSection tenantPublicId={tenantPublicId} tenantName={tenant.name} />
        )}
      </div>
    </div>
  );
};

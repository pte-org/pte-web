"use client";

import type { ReactElement } from "react";
import type { AdminDashboardResponse, DashboardProvinceCount } from "@pte/api-client";
import { VietnamDotMap, type VietnamDotMapPoint } from "@pte/ui";
import { PROVINCE_DISPLAY_LIMIT } from "../constants";
import { useAdminDashboardText } from "../hooks/useAdminDashboardText";
import { PROVINCE_COORDINATES } from "../provinceCoordinates";
import { formatNumber } from "../utils/format";
import { ProvinceList } from "./_ProvinceList";
import { SectionPanel } from "./SectionPanel";

export interface VietnamTenantMapPanelProps {
  section: AdminDashboardResponse["tenants"];
  onRetry: () => void;
  className?: string;
}

const isLocated = (row: DashboardProvinceCount): boolean => row.provinceCode !== null;

/**
 * Where tenants are, from the province given at registration: a dot map (one dot per province, sized by
 * its tenants, hover for the count) next to the ranked list. Tenants that never gave a province are named
 * in one line rather than hidden, so the picture never looks more complete than the data.
 */
export const VietnamTenantMapPanel = ({
  section,
  onRetry,
  className,
}: VietnamTenantMapPanelProps): ReactElement | null => {
  const { locale, messages, format } = useAdminDashboardText();

  return (
    <SectionPanel
      title={messages.mapTitle}
      subtitle={messages.mapSubtitle}
      section={section}
      onRetry={onRetry}
      className={className}
      emptyWhen={(data) =>
        data.byProvince.some(isLocated)
          ? null
          : { title: messages.mapEmptyTitle, description: messages.mapEmpty }
      }
    >
      {(data) => {
        const located = data.byProvince.filter(isLocated);
        const otherCount = located
          .slice(PROVINCE_DISPLAY_LIMIT)
          .reduce((sum, row) => sum + row.count, 0);
        const unlocated = data.byProvince.find((row) => !isLocated(row))?.count ?? 0;
        const total = data.byProvince.reduce((sum, row) => sum + row.count, 0);
        const points: VietnamDotMapPoint[] = located.flatMap((row) => {
          const lonLat = row.provinceCode ? PROVINCE_COORDINATES[row.provinceCode] : undefined;
          if (!lonLat || !row.provinceCode) return [];
          const name = row.provinceName ?? row.provinceCode;
          const count = formatNumber(row.count, locale);
          return [
            {
              key: row.provinceCode,
              lonLat,
              value: row.count,
              label: `${name} · ${count}`,
              title: format("mapPointTitle", { province: name, count }),
            },
          ];
        });
        return (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <figure className="flex flex-col gap-2">
              <VietnamDotMap
                points={points}
                ariaLabel={messages.mapAria}
                labels={{
                  sea: messages.mapSea,
                  hoangSa: messages.mapHoangSa,
                  truongSa: messages.mapTruongSa,
                }}
                className="mx-auto max-w-md"
              />
              <figcaption className="text-center text-xs text-[var(--ink-muted)]">
                {messages.mapLegend}
              </figcaption>
            </figure>
            <div className="flex flex-col gap-3">
              <ProvinceList
                rows={located.slice(0, PROVINCE_DISPLAY_LIMIT)}
                total={total}
                locale={locale}
              />
              {otherCount > 0 && (
                <p className="text-xs text-[var(--ink-secondary)]">
                  {format("mapOtherProvinces", { count: formatNumber(otherCount, locale) })}
                </p>
              )}
              {unlocated > 0 && (
                <p className="text-xs text-[var(--ink-muted)]">
                  {format("mapUnlocated", { count: formatNumber(unlocated, locale) })}
                </p>
              )}
            </div>
          </div>
        );
      }}
    </SectionPanel>
  );
};

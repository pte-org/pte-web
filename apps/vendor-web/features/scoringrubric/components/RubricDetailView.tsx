"use client";

import type { ReactElement } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge, DashboardCard, ErrorState, LoadingState, TabPanel, Tabs, useDashboardBreadcrumbLabel, useLocale, type TabItem } from "@pte/ui";
import { useRubricTaskType, useRubricVersions } from "../api";
import { RUBRIC_VERSION_PARAM } from "../constants";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { RubricCriteriaTab } from "./_RubricCriteriaTab";
import { RubricOverviewTab } from "./_RubricOverviewTab";
import { ScoreGuideLink } from "./_ScoreGuideLink";

interface RubricDetailViewProps {
  taskType: string;
}

import { RUBRIC_EDIT_TEXT, versionDetailHref } from "../versionConstants";
const TAB_PARAM = "tab";
const TABS_ID = "scoring-rubric-detail-tabs";
type DetailTab = "overview" | "criteria";
const DETAIL_TABS: readonly DetailTab[] = ["overview", "criteria"];
const isDetailTab = (value: string | null): value is DetailTab =>
  value !== null && (DETAIL_TABS as readonly string[]).includes(value);

/**
 * Rubric of one task type in two tabs: how the item score is built, then each trait with the level descriptions of
 * the one picked. An answer-key task type has only the first. The open tab lives in the URL, and the header links to
 * the task type's pages in the Pearson Score Guide. Everything shown is read from the rubric API; nothing is recomputed.
 */
export const RubricDetailView = ({ taskType }: RubricDetailViewProps): ReactElement => {
  const { messages: M, codeLabel } = useScoringRubricText();
  const { locale } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const versionsQuery = useRubricVersions();
  const versionParam = searchParams.get(RUBRIC_VERSION_PARAM);
  const openedFrom = versionsQuery.data?.find((version) => version.publicId === versionParam);
  // Opened from a version: the trail goes through it, so the way back is one click.
  useDashboardBreadcrumbLabel(pathname, taskType, openedFrom
    ? [{ label: `${RUBRIC_EDIT_TEXT[locale === "vi" ? "vi" : "en"].title} ${openedFrom.versionNo}`, href: versionDetailHref(openedFrom.publicId) }]
    : undefined);
  const rubricQuery = useRubricTaskType(taskType, versionParam);
  const rubric = rubricQuery.data;

  const isObjective = Boolean(rubric?.objectiveRule);
  const available: readonly DetailTab[] = isObjective ? ["overview"] : DETAIL_TABS;
  const requested = searchParams.get(TAB_PARAM);
  const activeTab: DetailTab = isDetailTab(requested) && available.includes(requested) ? requested : "overview";
  const labels: Record<DetailTab, string> = {
    overview: M.tabOverview,
    criteria: M.tabCriteria,
  };
  const items: TabItem[] = available.map((tab) => ({ id: tab, label: labels[tab] }));

  const selectTab = (tab: string): void => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(TAB_PARAM, tab);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <DashboardCard className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-mono text-2xl font-semibold text-[var(--ink-primary)]">{taskType}</h1>
          {rubric && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--ink-secondary)]">
              {rubric.skills.map((skill) => (
                <Badge key={skill} variant="info">
                  {codeLabel("skill", skill)}
                </Badge>
              ))}
              <span aria-hidden="true">·</span>
              <Badge variant="neutral">{`v${rubric.versionNo}`}</Badge>
            </div>
          )}
        </div>
        <ScoreGuideLink taskType={taskType} />
      </header>

      {rubricQuery.isLoading && <LoadingState rows={6} />}
      {rubricQuery.isError && <ErrorState title={M.detailError} />}

      {rubric && (
        <>
          {items.length > 1 && (
            <Tabs id={TABS_ID} items={items} value={activeTab} onChange={selectTab} variant="minimal" ariaLabel={M.tabsLabel} />
          )}
          <TabPanel id={`${TABS_ID}-overview`} active={activeTab === "overview"}>
            <RubricOverviewTab rubric={rubric} />
          </TabPanel>
          <TabPanel id={`${TABS_ID}-criteria`} active={activeTab === "criteria"}>
            <RubricCriteriaTab rubric={rubric} />
          </TabPanel>
        </>
      )}
    </DashboardCard>
  );
};

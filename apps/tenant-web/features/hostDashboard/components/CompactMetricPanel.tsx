"use client";

import type { ReactElement } from "react";
import type { DashboardSection } from "@pte/api-client";
import { PanelLink } from "./PanelLink";
import { SectionPanel } from "./SectionPanel";

export interface MetricRow {
  label: string;
  value: string;
}

interface CompactMetricPanelProps<T> {
  title: string;
  section: DashboardSection<T> | undefined;
  onRetry: () => void;
  rows: (data: T) => MetricRow[];
  href: string;
  linkLabel: string;
}

/**
 * Small card for a section that has no chart: its few counts side by side on one line, with the link
 * to the full screen in the header so the card stays one row tall.
 */
export const CompactMetricPanel = <T,>({
  title,
  section,
  onRetry,
  rows,
  href,
  linkLabel,
}: CompactMetricPanelProps<T>): ReactElement | null => (
  <SectionPanel
    title={title}
    section={section}
    onRetry={onRetry}
    actions={<PanelLink href={href}>{linkLabel}</PanelLink>}
    className="h-full"
  >
    {(data) => (
      <dl className="flex flex-wrap gap-x-6 gap-y-2">
        {rows(data).map((row) => (
          <div key={row.label} className="flex min-w-0 flex-col">
            <dt className="truncate text-xs text-[var(--ink-secondary)]">{row.label}</dt>
            <dd className="text-lg font-semibold tabular-nums text-[var(--ink-primary)]">{row.value}</dd>
          </div>
        ))}
      </dl>
    )}
  </SectionPanel>
);

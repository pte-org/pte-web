"use client";

import type { ReactElement } from "react";
import type {
  AdminDashboardResponse,
  DashboardCurrencyRevenue,
  DashboardMeta,
} from "@pte/api-client";
import { cn, TrendBarChart, type Locale, type TrendChartSeries } from "@pte/ui";
import { useAdminDashboardText } from "../hooks/useAdminDashboardText";
import { buildRevenueSeries, REVENUE_SERIES_KEY } from "../utils/charts";
import { comparisonPeriodLabel } from "../utils/comparison";
import { formatCurrency, formatNumber, formatPercent } from "../utils/format";
import { SectionPanel } from "./SectionPanel";

export interface RevenuePanelProps {
  section: AdminDashboardResponse["revenue"];
  /** Names the comparison ("vs the same period last year") next to each currency's change. */
  meta: DashboardMeta;
  onRetry: () => void;
  className?: string;
}

interface CurrencyCardProps {
  curr: DashboardCurrencyRevenue;
  locale: Locale;
  series: TrendChartSeries[];
  messages: ReturnType<typeof useAdminDashboardText>["messages"];
  paidOrdersText: string;
  comparisonText: string;
  previousText: string;
  isSingle: boolean;
}

/** Green when revenue grew, red when it fell; no colour without a ratio. */
const changeToneClass = (changePct: number | null): string =>
  changePct === null || changePct === 0
    ? "text-[var(--ink-secondary)]"
    : changePct > 0
      ? "text-[var(--mint-action)]"
      : "text-[var(--blush-action)]";

const CurrencyCard = ({
  curr,
  locale,
  series,
  messages,
  paidOrdersText,
  comparisonText,
  previousText,
  isSingle,
}: CurrencyCardProps): ReactElement => {
  const chartData = buildRevenueSeries(curr.monthly, locale);
  const comparison = (
    <div className="flex flex-col gap-0.5">
      <span className={cn("text-xs font-semibold tabular-nums", changeToneClass(curr.changePct))}>
        {comparisonText}
      </span>
      <span className="text-xs text-[var(--ink-muted)]">{previousText}</span>
    </div>
  );

  if (isSingle) {
    return (
      <div
        key={curr.currency}
        className="flex flex-col gap-6 rounded-lg border border-[var(--shell-border)] p-5 lg:flex-row lg:items-start lg:gap-8"
      >
        <div className="flex flex-col gap-3 lg:w-72 lg:shrink-0">
          <div>
            <span className="text-xs uppercase tracking-wide text-[var(--ink-muted)]">
              {curr.currency}
            </span>
            <p className="text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
              {formatCurrency(curr.current, curr.currency, locale)}
            </p>
          </div>
          {comparison}
          <p className="text-xs text-[var(--ink-secondary)]">{paidOrdersText}</p>
        </div>

        <div className="min-w-0 flex-1">
          <TrendBarChart
            data={chartData}
            series={series}
            chartClassName="h-56"
            ariaLabel={`${curr.currency} ${messages.revenueTitle}`}
            emptyLabel={messages.revenueEmpty}
            partialLabel={messages.growthPartial}
            valueFormatter={(val) => formatCurrency(val, curr.currency, locale)}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      key={curr.currency}
      className="flex flex-col gap-3 rounded-lg border border-[var(--shell-border)] p-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-xs uppercase tracking-wide text-[var(--ink-muted)]">
            {curr.currency}
          </span>
          <p className="text-xl font-bold tabular-nums text-[var(--ink-primary)]">
            {formatCurrency(curr.current, curr.currency, locale)}
          </p>
        </div>
        {comparison}
      </div>

      <p className="text-xs text-[var(--ink-secondary)]">{paidOrdersText}</p>

      <div className="min-w-0">
        <TrendBarChart
          data={chartData}
          series={series}
          chartClassName="h-52"
          ariaLabel={`${curr.currency} ${messages.revenueTitle}`}
          emptyLabel={messages.revenueEmpty}
          partialLabel={messages.growthPartial}
          valueFormatter={(val) => formatCurrency(val, curr.currency, locale)}
        />
      </div>
    </div>
  );
};

export const RevenuePanel = ({
  section,
  meta,
  onRetry,
  className,
}: RevenuePanelProps): ReactElement | null => {
  const { locale, messages, format } = useAdminDashboardText();
  const period = comparisonPeriodLabel(meta, { messages, format });
  const comparisonText = (curr: DashboardCurrencyRevenue): string =>
    curr.changePct === null
      ? format("revenueNoComparison", { period })
      : format("revenueChange", {
          change: `${curr.changePct > 0 ? "+" : ""}${formatPercent(curr.changePct, locale)}`,
          period,
        });

  const series: TrendChartSeries[] = [
    { key: REVENUE_SERIES_KEY, label: messages.revenueSeries, tone: "success" },
  ];

  return (
    <SectionPanel
      title={messages.revenueTitle}
      subtitle={messages.revenueSubtitle}
      section={section}
      onRetry={onRetry}
      className={className}
      emptyWhen={(data) =>
        data.currencies.length === 0 ? { title: messages.revenueEmpty } : null
      }
    >
      {(data) => {
        const isSingle = data.currencies.length === 1;

        return (
          <div className="flex flex-col gap-6">
            <p className="text-xs text-[var(--ink-muted)]">{messages.revenueSourceNote}</p>

            <div className={isSingle ? "grid grid-cols-1" : "grid grid-cols-1 gap-6 lg:grid-cols-2"}>
              {data.currencies.map((curr) => (
                <CurrencyCard
                  key={curr.currency}
                  curr={curr}
                  locale={locale}
                  series={series}
                  messages={messages}
                  paidOrdersText={format("revenuePaidOrders", {
                    count: formatNumber(curr.paidOrders.current, locale),
                  })}
                  comparisonText={comparisonText(curr)}
                  previousText={format("revenuePreviousAmount", {
                    amount: formatCurrency(curr.previous, curr.currency, locale),
                  })}
                  isSingle={isSingle}
                />
              ))}
            </div>
          </div>
        );
      }}
    </SectionPanel>
  );
};

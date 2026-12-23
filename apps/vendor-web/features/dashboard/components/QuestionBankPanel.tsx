"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import type { AdminDashboardResponse, QuestionPool, QuestionStatus } from "@pte/api-client";
import { Badge, cn } from "@pte/ui";
import { ADMIN_DASHBOARD_ROUTES, PERCENT_SCALE, QUESTION_STATUS_TONE } from "../constants";
import { useAdminDashboardText } from "../hooks/useAdminDashboardText";
import { formatNumber } from "../utils/format";
import { SectionPanel } from "./SectionPanel";

export interface QuestionBankPanelProps {
  section: AdminDashboardResponse["questionBank"];
  onRetry: () => void;
  className?: string;
}

const QUESTION_STATUSES: readonly QuestionStatus[] = [
  "DRAFT",
  "PENDING_APPROVAL",
  "APPROVED",
  "ARCHIVED",
];

const QUESTION_POOLS: readonly QuestionPool[] = ["EXAM", "PRACTICE"];

/** Whole-number share of the bank; 0 for an empty bank rather than a division by zero. */
const sharePercent = (count: number, total: number): number =>
  total > 0 ? Math.round((count / total) * PERCENT_SCALE) : 0;

export const QuestionBankPanel = ({
  section,
  onRetry,
  className,
}: QuestionBankPanelProps): ReactElement | null => {
  const { locale, messages, format } = useAdminDashboardText();

  return (
    <SectionPanel
      title={messages.questionBankTitle}
      subtitle={messages.questionBankSubtitle}
      footerAction={
        <Link
          href={ADMIN_DASHBOARD_ROUTES.questions}
          className="text-xs font-semibold text-action hover:underline"
        >
          {messages.questionBankManage}
        </Link>
      }
      section={section}
      onRetry={onRetry}
      className={className}
    >
      {(data) => (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--shell-border)] pb-3">
            <div>
              <span className="text-xs uppercase tracking-wide text-[var(--ink-muted)]">
                {messages.questionBankTotal}
              </span>
              <p className="text-2xl font-bold tabular-nums text-[var(--ink-primary)]">
                {formatNumber(data.total, locale)}
              </p>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              {format("questionBankCreatedInWindow", {
                count: formatNumber(data.createdInWindow.current, locale),
              })}
            </p>
          </div>

          {/* Status Breakdown */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              {messages.byStatusTitle}
            </h4>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {QUESTION_STATUSES.map((status) => {
                const count = data.byStatus[status] ?? 0;
                const tone = QUESTION_STATUS_TONE[status];
                return (
                  <div
                    key={status}
                    className={cn("rounded-lg border p-3 transition-colors", tone.card)}
                  >
                    <dt className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                      <span
                        aria-hidden="true"
                        className={cn("size-2 shrink-0 rounded-full", tone.dot)}
                      />
                      {messages[`questionStatus${status}`]}
                    </dt>
                    <dd className={cn("mt-1 text-xl font-bold tabular-nums", tone.value)}>
                      {formatNumber(count, locale)}
                    </dd>
                    <dd className="text-xs text-[var(--ink-muted)]">
                      {format("questionStatusShare", { percent: sharePercent(count, data.total) })}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Approved Pool Stock */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              {messages.approvedExamStock}
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {QUESTION_POOLS.map((pool) => {
                const label =
                  pool === "EXAM" ? messages.approvedExamStock : messages.approvedPracticeStock;
                return (
                  <div
                    key={pool}
                    className="flex items-center justify-between rounded-lg border border-[var(--shell-border)] p-3"
                  >
                    <div>
                      <span className="text-sm font-medium text-[var(--ink-primary)]">{label}</span>
                      <div className="mt-1">
                        <Badge variant={pool === "EXAM" ? "info" : "neutral"}>
                          {messages[`questionPool${pool}` as keyof typeof messages] ?? pool}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-lg font-bold tabular-nums text-[var(--ink-primary)]">
                      {formatNumber(data.approvedByPool[pool] ?? 0, locale)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </SectionPanel>
  );
};

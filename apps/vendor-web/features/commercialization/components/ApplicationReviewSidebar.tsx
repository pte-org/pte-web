"use client";

import type { ReactElement } from "react";
import { CheckIcon, ClockIcon, InfoIcon, ShieldIcon, useLocale } from "@pte/ui";
import type { TenantApplicationResponse } from "@pte/api-client";
import { ADMIN_APPLICATION_DETAIL_TEXT as RAW_TEXT } from "../constants";
import { formatDateTime, hoursUntil, slaWindowHours } from "../applicationFormat";
import { useApplicationQuestionsCopy } from "../applicationQuestionsCopy";
import { TAX_LOOKUP_URL } from "../applicationReviewLinks";

type DetailText = typeof RAW_TEXT;

interface ApplicationReviewSidebarProps {
  application: TenantApplicationResponse;
  text: DetailText;
  /** Captured once per mount so the remaining time does not shift while rendering. */
  nowMs: number;
}

const CARD = "rounded-xl border border-slate-200 bg-white p-5 shadow-xs";

/** The step dot of the timeline, in the colour of the state it marks. */
const DOT = "mt-1 h-2 w-2 shrink-0 rounded-full";

const CheckBadge = (): ReactElement => (
  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
    <CheckIcon className="h-2.5 w-2.5 stroke-[2.5]" />
  </span>
);

/** Right-hand column of the review screen: how much of the response time is left, the timeline, and the checks. */
export const ApplicationReviewSidebar = ({ application, text: T, nowMs }: ApplicationReviewSidebarProps): ReactElement => {
  const { locale } = useLocale();
  const copy = useApplicationQuestionsCopy();
  const hoursLeft = application.responseDueAt ? hoursUntil(application.responseDueAt, nowMs) : null;
  // The window is whatever the platform setting was, read off this application: from receipt to its due time.
  const totalHours = slaWindowHours(application.submittedAt, application.responseDueAt);
  const slaPercent =
    hoursLeft !== null && totalHours !== null
      ? Math.max(0, Math.min(100, Math.round((hoursLeft / totalHours) * 100)))
      : null;
  const decisionDot =
    application.status === "PENDING"
      ? "animate-pulse bg-amber-400 ring-4 ring-amber-50"
      : application.status === "APPROVED"
        ? "bg-emerald-500 ring-4 ring-emerald-50"
        : "bg-red-500 ring-4 ring-red-50";

  return (
    <div className="flex flex-col gap-5">
      <div className={CARD}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ClockIcon className="h-4 w-4 text-slate-500" />
            <span>{T.SLA_SECTION_TITLE}</span>
          </h3>
          {hoursLeft !== null && (
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                hoursLeft > 24
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : hoursLeft > 0
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {hoursLeft >= 0
                ? `${T.SLA_REMAINING_PREFIX} ${hoursLeft}h / ${totalHours}h`
                : `${T.RESPONSE_OVERDUE} ${Math.abs(hoursLeft)}h`}
            </span>
          )}
        </div>

        {slaPercent !== null && (
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  slaPercent > 33 ? "bg-emerald-500" : slaPercent > 15 ? "bg-amber-500" : "bg-red-500"
                }`}
                style={{ width: `${Math.max(5, Math.min(100, slaPercent))}%` }}
              />
            </div>
          </div>
        )}

        {/* Timeline: a thin line joins the two dots so the steps read as one path. */}
        <div className="mt-4 flex flex-col border-t border-slate-100 pt-3.5 text-xs">
          <div className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <span className={`${DOT} bg-emerald-500 ring-4 ring-emerald-50`} />
              <span aria-hidden="true" className="mt-2 w-px flex-1 bg-slate-200" />
            </div>
            <div className="flex-1 pb-5">
              <p className="font-semibold text-slate-800">{formatDateTime(application.submittedAt, locale)}</p>
              <p className="text-slate-400">{T.TIMELINE_SUBMITTED}</p>
            </div>
          </div>

          <div className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <span className={`${DOT} ${decisionDot}`} />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-slate-800">
                {application.status === "PENDING"
                  ? T.TIMELINE_PENDING
                  : application.status === "APPROVED"
                    ? T.TIMELINE_APPROVED
                    : T.TIMELINE_REJECTED}
              </p>
              {application.reviewedAt && (
                <p className="text-slate-400">
                  {formatDateTime(application.reviewedAt, locale)}
                  {application.reviewedBy ? ` • ${application.reviewedBy}` : ""}
                </p>
              )}
              {application.rejectReason && (
                <p className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs leading-relaxed text-red-700">
                  <span className="font-semibold">{T.REJECTION_REASON_LABEL}: </span>
                  {application.rejectReason}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={CARD}>
        <h3 className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <ShieldIcon className="h-4 w-4 text-slate-500" />
          <span>{T.COMPLIANCE_TITLE}</span>
        </h3>
        <ul className="flex flex-col gap-3 text-xs text-slate-600">
          <li className="flex items-start gap-2.5">
            <CheckBadge />
            <span className="font-medium text-slate-700">{T.COMPLIANCE_CODE_VALID}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700">
              <InfoIcon className="h-2.5 w-2.5" />
            </span>
            {/* The reviewer looks the tax code up by hand, so the note itself is the link, in the link colour. */}
            <a
              href={TAX_LOOKUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={copy.OPEN_LINK}
              className="font-medium text-blue-600 underline-offset-2 hover:underline"
            >
              {T.COMPLIANCE_REVIEW_NOTE} <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

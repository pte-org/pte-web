"use client";

import { useState, type ReactElement } from "react";
import { OfficeBuildingIcon, UserCircleIcon, CheckIcon, CopyIcon } from "@pte/ui";
import type { TenantApplicationResponse } from "@pte/api-client";
import { ADMIN_APPLICATION_DETAIL_TEXT as RAW_TEXT } from "../constants";
import { ApplicationAddress, ApplicationAnswers } from "./ApplicationAddressAndAnswers";
import { ApplicationReviewSidebar } from "./ApplicationReviewSidebar";

type DetailText = typeof RAW_TEXT;

/** Field label, in sentence case like the screening questions below it, so the three sections read as one. */
const LABEL = "text-xs font-medium text-slate-500";

interface ApplicationInfoSectionsProps {
  application: TenantApplicationResponse;
  text: DetailText;
  organizationTypeLabels: Record<string, string>;
  /** Captured once per mount so the elapsed and remaining times do not shift while rendering. */
  nowMs: number;
}

const CopyButton = ({ value }: { value: string }): ReactElement => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent): void => {
    e.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Đã sao chép" : "Sao chép"}
      className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
      aria-label="Sao chép"
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 stroke-[2.5] text-emerald-600" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5" />
      )}
    </button>
  );
};

export const ApplicationInfoSections = ({
  application,
  text: T,
  organizationTypeLabels,
  nowMs,
}: ApplicationInfoSectionsProps): ReactElement => {
  const empty = T.EMPTY_VALUE;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.85fr_1.15fr]">
      {/* Cột trái: Thông tin đăng ký chi tiết (Card lớn duy nhất) */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        {/* Phần 1: Thông tin tổ chức */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <OfficeBuildingIcon className="h-5 w-5 text-slate-500" />
            <span>{T.ORGANIZATION_SECTION}</span>
          </h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <p className={LABEL}>
                {T.ORGANIZATION_NAME}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{application.orgName}</p>
            </div>
            <div>
              <p className={LABEL}>
                {T.ORGANIZATION_TYPE}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {organizationTypeLabels[application.orgType] ?? application.orgType}
              </p>
            </div>
            <div>
              <p className={LABEL}>
                {T.REQUESTED_TENANT_CODE}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                  {application.requestedCode}
                </span>
                <CopyButton value={application.requestedCode} />
              </div>
            </div>
            <div>
              <p className={LABEL}>
                {T.TAX_CODE}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="font-mono text-sm font-medium text-slate-900">
                  {application.taxCode || empty}
                </span>
                {application.taxCode && <CopyButton value={application.taxCode} />}
              </div>
            </div>
            <ApplicationAddress application={application} />
          </div>
        </div>

        {/* Phân cách */}
        <div className="my-6 border-t border-slate-100" />

        {/* Phần 2: Người đại diện */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserCircleIcon className="h-5 w-5 text-slate-500" />
            <span>{T.REPRESENTATIVE_SECTION}</span>
          </h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <p className={LABEL}>
                {T.WORK_EMAIL}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <a
                  href={`mailto:${application.contactEmail}`}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  {application.contactEmail}
                </a>
                <CopyButton value={application.contactEmail} />
              </div>
            </div>
            <div>
              <p className={LABEL}>
                {T.PHONE}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                {application.contactPhone ? (
                  <>
                    <a
                      href={`tel:${application.contactPhone}`}
                      className="text-sm font-medium text-slate-900 hover:underline"
                    >
                      {application.contactPhone}
                    </a>
                    <CopyButton value={application.contactPhone} />
                  </>
                ) : (
                  <span className="text-sm text-slate-400">{empty}</span>
                )}
              </div>
            </div>
          </div>
        </div>
        <ApplicationAnswers answers={application.answers} />
      </div>

      <ApplicationReviewSidebar application={application} text={T} nowMs={nowMs} />
    </div>
  );
};

"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { Alert, Button, Input, ProgressBar, useToastOnChange } from "@pte/ui";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { useStudentImportPreview, useStudentQuotaQuery } from "../api";
import { BILLING_TEXT as T, PLANS_HOME_HREF } from "../constants";
import { BillingPanel } from "./BillingPanel";

export const QuotaView = (): ReactElement => {
  const { data: quota, isLoading, isError } = useStudentQuotaQuery();
  const preview = useStudentImportPreview();
  const [adding, setAdding] = useState("18");
  const usedPercentage =
    quota && quota.limit > 0 ? Math.min(100, Math.round((quota.current / quota.limit) * 100)) : 0;
  // A failed preview is the result of the host's request; a failed quota load is the page's own state.
  useToastOnChange(preview.error, getUserFacingApiErrorMessage(preview.error, T.QUOTA_ERROR), "error");
  const errorMessage = isError ? T.QUOTA_ERROR : undefined;

  const runPreview = (): void => {
    const count = Number(adding);
    if (Number.isInteger(count) && count >= 0) void preview.mutateAsync({ adding: count });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
            href={PLANS_HOME_HREF}
            className="text-sm font-semibold text-action hover:underline"
          >
            {T.ADD_CAPACITY}
          </Link>
      </div>
      {errorMessage && <Alert tone="error">{errorMessage}</Alert>}
      {isLoading && <p className="text-sm text-slate-500">{T.LOADING_QUOTA}</p>}
      {quota && (
        <>
          <BillingPanel title={T.CURRENT_CAPACITY} subtitle={T.CURRENT_CAPACITY_SUBTITLE}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900">
                {T.CURRENT_USAGE(quota.current, quota.limit)}
              </span>
              <span className="text-slate-500">{T.USED(usedPercentage)}</span>
            </div>
            <ProgressBar
              value={usedPercentage}
              max={100}
              className="mt-3"
              label={T.STUDENT_CAPACITY_USED}
            />
            {usedPercentage >= 80 ? (
              <Alert className="mt-5" tone="warning">
                {T.CAPACITY_ALMOST_FULL}{" "}
                <Link href={PLANS_HOME_HREF} className="font-semibold underline">
                  {T.ADD_STUDENT_CAPACITY}
                </Link>{" "}
                {T.CAPACITY_WARNING_SUFFIX}
              </Alert>
            ) : (
              <Alert className="mt-5" tone="info">
                {T.ROSTER_IMPORT_NOTICE}
              </Alert>
            )}
          </BillingPanel>
          <BillingPanel title={T.IMPORT_PREVIEW} subtitle={T.IMPORT_PREVIEW_SUBTITLE}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Input
                id="preview-adding"
                label={T.STUDENTS_TO_ADD}
                type="number"
                min="0"
                value={adding}
                onChange={(event) => setAdding(event.target.value)}
              />
              <Button onClick={runPreview} isLoading={preview.isPending}>
                {T.PREVIEW_QUOTA}
              </Button>
            </div>
            {preview.data && (
              <div className="mt-5 grid gap-3 rounded-md bg-slate-50 p-4 text-sm sm:grid-cols-4">
                <Metric label={T.CURRENT} value={String(preview.data.current)} />
                <Metric label={T.ADDING} value={String(preview.data.adding)} />
                <Metric label={T.REMAINING} value={String(preview.data.remaining)} />
                <Metric
                  label={T.RESULT}
                  value={preview.data.allowed ? T.ALLOWED : T.BLOCKED}
                  tone={preview.data.allowed ? "text-emerald-700" : "text-rose-700"}
                />
              </div>
            )}
          </BillingPanel>
        </>
      )}
    </div>
  );
};

const Metric = ({
  label,
  value,
  tone = "text-slate-900",
}: {
  label: string;
  value: string;
  tone?: string;
}): ReactElement => (
  <div>
    <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
    <p className={`mt-1 font-semibold ${tone}`}>{value}</p>
  </div>
);

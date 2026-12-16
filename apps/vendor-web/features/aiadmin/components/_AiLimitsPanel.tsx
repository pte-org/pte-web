"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiStatusLimits } from "@pte/api-client";
import {
  Button, DashboardPanel, PencilIcon, ProgressBar, UnsavedChangesDialog, UnsavedChangesGuard, useLeaveAfterSave, useToast,
} from "@pte/ui";
import { useRouter } from "next/navigation";
import { useUpdateGenerationLimits } from "../api";
import {
  GENERATION_LIMITS, LIMIT_HINTS, LIMIT_ZERO_LABEL, USAGE_WARNING_RATIO, type AiAdminCopy, type DailyUsage, type GenerationLimit,
} from "../constants";
import { useLimitsEditing } from "../hooks/useLimitsEditing";
import { LimitEditor } from "./_LimitEditor";

interface AiLimitsPanelProps {
  limits: AiStatusLimits;
  /** Today's use, shown against the two daily limits; absent while it loads. */
  usage?: DailyUsage;
  copy: AiAdminCopy;
}

interface LimitValueProps {
  limit: GenerationLimit;
  value: number;
  /** Today's use for a daily limit, shown as "used / limit" with a bar. */
  used?: number;
  copy: AiAdminCopy;
}

/**
 * A limit as a big number with its unit beside it; a daily limit of 0 means no limit and says so in words. A daily
 * limit also shows today's use: "used / limit" with a bar, or the use alone under "Unlimited".
 */
const LimitValue = ({ limit, value, used, copy }: LimitValueProps): ReactElement => {
  const unit = <span className="text-sm text-[var(--ink-secondary)]">{copy[limit.unit].replace("{count}", "").trim()}</span>;
  if (value === 0 && limit.min === 0) {
    return (
      <div>
        <span className="text-lg font-semibold text-[var(--ink-primary)]">{copy[LIMIT_ZERO_LABEL[limit.field] ?? "UNLIMITED"]}</span>
        {used !== undefined ? (
          <p className="text-xs text-[var(--ink-muted)]">{copy.USED_TODAY.replace("{count}", String(used))}</p>
        ) : null}
      </div>
    );
  }
  if (used === undefined) {
    return (
      <span>
        <span className="text-2xl font-semibold tabular-nums text-[var(--ink-primary)]">{value}</span> {unit}
      </span>
    );
  }
  return (
    <div className="space-y-1.5">
      <span>
        <span className="text-2xl font-semibold tabular-nums text-[var(--ink-primary)]">{used}</span>
        <span className="text-lg tabular-nums text-[var(--ink-muted)]"> / {value}</span> {unit}
      </span>
      <ProgressBar value={Math.min(used, value)} max={value} label={copy.USED_OF_LIMIT}
        tone={used >= value * USAGE_WARNING_RATIO ? "warning" : "success"} />
    </div>
  );
};

const usedFor = (field: GenerationLimit["field"], usage: DailyUsage | undefined): number | undefined =>
  usage && (field === "maxItemsPerUserPerDay" || field === "maxItemsPerDayGlobal") ? usage[field] : undefined;

/**
 * The generation limits. Read-only until Edit; Save stores every changed limit at once. Leaving the edit with unsaved
 * changes asks whether to save first; the dialog's close button keeps the person editing.
 */
export const AiLimitsPanel = ({ limits, usage, copy }: AiLimitsPanelProps): ReactElement => {
  const edit = useLimitsEditing(limits);
  const conflictOf = (limit: GenerationLimit): string | undefined => {
    const pair = edit.aboveCeiling(limit);
    return pair && copy[pair.message].replace("{ceiling}", edit.drafts[pair.ceiling] ?? String(limits[pair.ceiling]));
  };
  const update = useUpdateGenerationLimits();
  const { showToast } = useToast();
  const [leaving, setLeaving] = useState(false);
  const leaveAfterSave = useLeaveAfterSave();
  const router = useRouter();

  const save = (): void => {
    if (edit.changes.length === 0) {
      edit.stop();
      return;
    }
    update.mutate(edit.changes.map(({ limit, value }) => ({ settingKey: limit.settingKey, value })), {
      onSuccess: () => {
        setLeaving(false);
        edit.stop();
        showToast(copy.LIMIT_SAVED, { tone: "success" });
        leaveAfterSave.settle();
      },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.LIMIT_ERROR), { tone: "error" }),
    });
  };
  const exit = (): void => (edit.changes.length > 0 || edit.anyInvalid ? setLeaving(true) : edit.stop());
  const discard = (): void => {
    setLeaving(false);
    edit.stop();
  };

  const actions = edit.editing ? (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="secondary" onClick={exit} disabled={update.isPending}>{copy.LIMIT_EXIT}</Button>
      <Button size="sm" onClick={save} isLoading={update.isPending}
        disabled={edit.anyInvalid || edit.changes.length === 0}>{copy.LIMIT_SAVE}</Button>
    </div>
  ) : (
    <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />} onClick={edit.start}>
      {copy.LIMIT_EDIT}
    </Button>
  );

  return (
    <DashboardPanel title={copy.LIMITS_PANEL} actions={actions}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-0 lg:divide-x lg:divide-[var(--shell-border)]">
        {GENERATION_LIMITS.map((limit) => (
          <div key={limit.field} className="min-w-0 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            {/* Two lines tall for every label, so the fields below line up whether the label wraps or not. */}
            <dt className="flex min-h-8 items-end text-xs font-semibold uppercase leading-4 tracking-wide text-[var(--ink-muted)]">
              {copy[limit.label]}
            </dt>
            <dd className="mt-1.5">
              {edit.editing ? (
                <LimitEditor limit={limit} copy={copy} value={edit.drafts[limit.field] ?? String(limits[limit.field])}
                  invalid={edit.invalid(limit)} onChange={(value) => edit.setDraft(limit.field, value)}
                  conflict={conflictOf(limit)} />
              ) : (
                <LimitValue limit={limit} value={limits[limit.field]} used={usedFor(limit.field, usage)} copy={copy} />
              )}
            </dd>
          </div>
        ))}
      </dl>
      {/* The explanations are one sentence each for the whole strip, not for the one narrow cell they belong to. */}
      {edit.editing && (
        <dl className="mt-5 grid gap-x-6 gap-y-3 rounded-lg bg-[var(--surface-subtle)] p-4 text-xs sm:grid-cols-2">
          {LIMIT_HINTS.map(({ label, hint }) => (
            <div key={hint}>
              <dt className="font-semibold text-[var(--ink-secondary)]">{copy[label]}</dt>
              <dd className="mt-0.5 leading-5 text-[var(--ink-muted)]">{copy[hint]}</dd>
            </div>
          ))}
        </dl>
      )}
      <UnsavedChangesDialog open={leaving} isSaving={update.isPending} onSaveAndLeave={save} onLeave={discard}
        onStay={() => setLeaving(false)} />
      <UnsavedChangesGuard isDirty={edit.editing && edit.changes.length > 0} isSaving={update.isPending}
        onSaveAndLeave={(proceed) => leaveAfterSave.request(proceed, save)} onNavigate={(href) => router.push(href)} />
    </DashboardPanel>
  );
};

"use client";

import { useMemo, useRef, useState, type FormEvent, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  DashboardCard,
  EmptyState,
  InfoIcon,
  LoadingState,
  useToast,
  UnsavedChangesGuard,
  useLeaveAfterSave,
} from "@pte/ui";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { usePlatformSettingsQuery, useUpdatePlatformSettings } from "../api";
import { PLATFORM_SETTING_GROUPS } from "../platformSettingGroups";
import { PlatformSettingGroupSection } from "./_PlatformSettingGroup";
import { PlatformSettingsDialogs } from "./_PlatformSettingsDialogs";
import { PlatformSettingsSaveBar } from "./_PlatformSettingsSaveBar";
import {
  PLATFORM_SETTING_CATEGORY,
  PLATFORM_SETTING_CATEGORY_AI,
  PLATFORM_SETTING_PRESENTATION,
  PLATFORM_SETTINGS_TEXT as RAW_PLATFORM_SETTINGS_TEXT,
  type PlatformSettingKey,
} from "../constants";
import { useAdminCopy } from "@/features/i18n/adminCopy";

type DraftValues = Record<string, string>;

/** The note that belongs to the commercial group only, not to the AI or exam settings. */
const COMMERCIAL_GROUP_ID = "commercial";

interface PlatformSettingsViewProps {
  /** Where the reset button goes, beside the page tabs; without one the button is not shown. */
  actionsSlot?: HTMLElement | null;
}

export const PlatformSettingsView = ({ actionsSlot = null }: PlatformSettingsViewProps): ReactElement => {
  const T = useAdminCopy(RAW_PLATFORM_SETTINGS_TEXT);
  const presentations = useAdminCopy(PLATFORM_SETTING_PRESENTATION);
  const groups = useAdminCopy(PLATFORM_SETTING_GROUPS);
  const { showToast } = useToast();
  const { data: settings = [], isLoading, isError, refetch } = usePlatformSettingsQuery();
  const update = useUpdatePlatformSettings();
  const [values, setValues] = useState<DraftValues>({});
  const [resetOpen, setResetOpen] = useState(false);
  const [disableOpen, setDisableOpen] = useState(false);
  const leaveAfterSave = useLeaveAfterSave();
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const editableSettings = useMemo(
    () =>
      settings.filter(
        (setting) =>
          setting.editable &&
          (setting.category === PLATFORM_SETTING_CATEGORY ||
            setting.category === PLATFORM_SETTING_CATEGORY_AI) &&
          setting.key in PLATFORM_SETTING_PRESENTATION,
      ),
    [settings],
  );

  const changeCount = editableSettings.filter(
    (setting) => values[setting.key] !== undefined && values[setting.key] !== setting.value,
  ).length;
  const hasChanges = changeCount > 0;
  // Every field already holds its default: nothing to restore.
  const atDefaults = editableSettings.every(
    (setting) => (values[setting.key] ?? setting.value) === setting.defaultValue,
  );
  // Core switches that are on now and would be saved off: these get a confirmation first.
  const disabling = editableSettings.flatMap((setting) => {
    const presentation = presentations[setting.key as PlatformSettingKey];
    return presentation?.offWarning && setting.value === "true" && values[setting.key] === "false"
      ? [{ key: setting.key, label: presentation.label, warning: presentation.offWarning }]
      : [];
  });
  const updateError = update.error
    ? getUserFacingApiErrorMessage(update.error, T.ERROR)
    : undefined;

  const persist = async (): Promise<void> => {
    update.reset();
    try {
      await update.mutateAsync({
        settings: editableSettings.map((setting) => ({
          key: setting.key,
          value: values[setting.key] ?? setting.value,
        })),
      });
      showToast(T.SAVED, { tone: "success" });
      // The saved values are the new baseline, so the bar goes away with nothing left to discard.
      setValues({});
      leaveAfterSave.settle();
    } catch (error) {
      showToast(getUserFacingApiErrorMessage(error, T.ERROR), { tone: "error" });
    }
  };

  const save = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (update.isPending || !hasChanges) return;
    if (disabling.length > 0) {
      setDisableOpen(true);
      return;
    }
    void persist();
  };

  // Only fills the fields, so the defaults can be checked before Save writes anything.
  const resetToDefaults = (): void => {
    setValues(
      Object.fromEntries(editableSettings.map((setting) => [setting.key, setting.defaultValue])),
    );
    update.reset();
    setResetOpen(false);
  };

  const panelStatus = isLoading
    ? "loading"
    : isError
      ? "error"
      : editableSettings.length === 0
        ? "empty"
        : "content";

  if (panelStatus !== "content") {
    return (
      <DashboardCard className="flex flex-col gap-4">
        {panelStatus === "loading" && <LoadingState label={T.LOADING} rows={6} />}
        {panelStatus === "error" && (
          <Alert tone="error">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{T.ERROR}</span>
              <Button size="sm" variant="secondary" onClick={() => void refetch()}>
                {T.RETRY}
              </Button>
            </div>
          </Alert>
        )}
        {panelStatus === "empty" && <EmptyState title={T.NO_SETTINGS} />}
      </DashboardCard>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {updateError && <Alert tone="error">{updateError}</Alert>}
      {/* A risky action, so it sits up with the tabs, away from Save, and asks first. */}
      {actionsSlot &&
        createPortal(
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={update.isPending || atDefaults}
            onClick={() => setResetOpen(true)}
          >
            {T.RESET}
          </Button>,
          actionsSlot,
        )}
      <form ref={formRef} className="flex flex-col gap-4" onSubmit={save}>
        {groups.map((group) => (
          <PlatformSettingGroupSection
            key={group.id}
            group={group}
            settings={editableSettings}
            presentations={presentations}
            text={T}
            values={values}
            onChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))}
            note={
              group.id === COMMERCIAL_GROUP_ID ? (
                <p className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--sky-action)]/25 bg-[var(--sky-tint)]/60 px-3.5 py-3 text-sm text-[var(--ink-secondary)]">
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sky-action)]" />
                  {T.IMPACT_NOTE}
                </p>
              ) : undefined
            }
          />
        ))}
        <PlatformSettingsSaveBar
          text={T}
          changeCount={changeCount}
          isSaving={update.isPending}
          onDiscard={() => setValues({})}
        />
      </form>
      <PlatformSettingsDialogs
        text={T}
        resetOpen={resetOpen}
        onResetConfirm={resetToDefaults}
        onResetClose={() => setResetOpen(false)}
        disabling={disabling}
        disableOpen={disableOpen}
        onDisableConfirm={() => {
          setDisableOpen(false);
          void persist();
        }}
        onDisableClose={() => setDisableOpen(false)}
      />
      <UnsavedChangesGuard
        isDirty={hasChanges}
        isSaving={update.isPending}
        onSaveAndLeave={(proceed) =>
          leaveAfterSave.request(proceed, () => formRef.current?.requestSubmit())
        }
        onNavigate={(href) => router.push(href)}
      />
    </div>
  );
};

"use client";

import { useMemo, useRef, useState, type FormEvent, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  DashboardCard,
  EmptyState,
  InfoIcon,
  LoadingState,
  PageHeader,
  useToast,
  UnsavedChangesGuard,
  useLeaveAfterSave,
} from "@pte/ui";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { usePlatformSettingsQuery, useUpdatePlatformSettings } from "../api";
import { PLATFORM_SETTING_GROUPS } from "../platformSettingGroups";
import { PlatformSettingGroupSection } from "./_PlatformSettingGroup";
import { PlatformSettingsActions } from "./_PlatformSettingsActions";
import {
  PLATFORM_SETTING_CATEGORY,
  PLATFORM_SETTING_CATEGORY_AI,
  PLATFORM_SETTING_PRESENTATION,
  PLATFORM_SETTINGS_TEXT as RAW_PLATFORM_SETTINGS_TEXT,
} from "../constants";
import { useAdminCopy } from "@/features/i18n/adminCopy";

type DraftValues = Record<string, string>;

export const PlatformSettingsView = (): ReactElement => {
  const T = useAdminCopy(RAW_PLATFORM_SETTINGS_TEXT);
  const presentations = useAdminCopy(PLATFORM_SETTING_PRESENTATION);
  const groups = useAdminCopy(PLATFORM_SETTING_GROUPS);
  const { showToast } = useToast();
  const { data: settings = [], isLoading, isError, refetch } = usePlatformSettingsQuery();
  const update = useUpdatePlatformSettings();
  const [values, setValues] = useState<DraftValues>({});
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

  const hasChanges = editableSettings.some(
    (setting) => values[setting.key] !== undefined && values[setting.key] !== setting.value,
  );
  // Every field already holds its default: nothing to restore.
  const atDefaults = editableSettings.every(
    (setting) => (values[setting.key] ?? setting.value) === setting.defaultValue,
  );
  const updateError = update.error
    ? getUserFacingApiErrorMessage(update.error, T.ERROR)
    : undefined;

  const save = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (update.isPending || !hasChanges) return;

    update.reset();
    try {
      await update.mutateAsync({
        settings: editableSettings.map((setting) => ({
          key: setting.key,
          value: values[setting.key] ?? setting.value,
        })),
      });
      showToast(T.SAVED, { tone: "success" });
      leaveAfterSave.settle();
    } catch (error) {
      showToast(getUserFacingApiErrorMessage(error, T.ERROR), { tone: "error" });
    }
  };

  // Only fills the fields, so the defaults can be checked before Save writes anything.
  const resetToDefaults = (): void => {
    setValues(
      Object.fromEntries(editableSettings.map((setting) => [setting.key, setting.defaultValue])),
    );
    update.reset();
  };

  const panelStatus = isLoading
    ? "loading"
    : isError
      ? "error"
      : editableSettings.length === 0
        ? "empty"
        : "content";

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-2">
        <PageHeader title={T.TITLE} />
        <p className="text-sm text-[var(--ink-secondary)]">{T.DESCRIPTION}</p>
      </div>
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
        {panelStatus === "content" && (
          <>
            {updateError && <Alert tone="error">{updateError}</Alert>}
            <form
              ref={formRef}
              className="flex flex-col gap-5"
              onSubmit={(event) => void save(event)}
            >
              {groups.map((group) => (
                <PlatformSettingGroupSection
                  key={group.id}
                  group={group}
                  settings={editableSettings}
                  presentations={presentations}
                  text={T}
                  values={values}
                  onChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))}
                />
              ))}
              <p className="flex items-start gap-2 rounded-lg border border-[var(--sky-action)]/25 bg-[var(--sky-tint)]/60 px-3.5 py-3 text-sm text-[var(--ink-secondary)]">
                <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sky-action)]" />
                {T.IMPACT_NOTE}
              </p>
              <PlatformSettingsActions
                text={T}
                hasChanges={hasChanges}
                isSaving={update.isPending}
                atDefaults={atDefaults}
                onReset={resetToDefaults}
              />
            </form>
            <UnsavedChangesGuard
              isDirty={hasChanges}
              isSaving={update.isPending}
              onSaveAndLeave={(proceed) =>
                leaveAfterSave.request(proceed, () => formRef.current?.requestSubmit())
              }
              onNavigate={(href) => router.push(href)}
            />
          </>
        )}
      </DashboardCard>
    </div>
  );
};

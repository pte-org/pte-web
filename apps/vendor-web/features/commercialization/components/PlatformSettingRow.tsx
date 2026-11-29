"use client";

import type { ReactElement } from "react";
import { CheckIcon, GearIcon, Input, cn, useLocale } from "@pte/ui";
import type { PlatformSettingResponse } from "@pte/api-client";
import type { PlatformSettingPresentation, PlatformSettingsText } from "../constants";
import { PLATFORM_SETTING_ICONS } from "../platformSettingIcons";

interface PlatformSettingRowProps {
  setting: PlatformSettingResponse;
  presentation: PlatformSettingPresentation;
  text: PlatformSettingsText;
  value: string;
  onChange: (value: string) => void;
}

const HOURS_PER_DAY = 24;

const fill = (template: string, values: Record<string, string | number>): string =>
  Object.entries(values).reduce((out, [key, item]) => out.replace(`{${key}}`, String(item)), template);

/**
 * One setting on one line: its name, what it does and its default on the left, a compact number field with its unit
 * on the right, so the number and its unit stay together however wide the card is. For boolean settings, renders a toggle switch.
 */
export const PlatformSettingRow = ({ setting, presentation, text, value, onChange }: PlatformSettingRowProps): ReactElement => {
  const { locale } = useLocale();
  const isBoolean = presentation.isBoolean || setting.type === "BOOLEAN";
  const isTrueValue = value === "true";
  const hours = !isBoolean ? Number(value) : 0;
  const days = !isBoolean && presentation.hoursAsDays && value.trim() !== "" && Number.isFinite(hours) && hours >= HOURS_PER_DAY
    ? (hours / HOURS_PER_DAY).toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 1 })
    : null;
  const inputId = `setting-${setting.key}`;
  const settingIcon = Object.hasOwn(PLATFORM_SETTING_ICONS, setting.key)
    ? PLATFORM_SETTING_ICONS[setting.key]
    : undefined;
  const Icon = settingIcon ?? GearIcon;

  return (
    <div className="flex flex-col gap-3 py-5 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
      <div className="flex min-w-0 items-start gap-3 sm:max-w-[60%]">
        <span
          aria-hidden="true"
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-lg",
            presentation.hoursAsDays && !isBoolean
              ? "bg-[var(--cream-tint)] text-[var(--cream-action)]"
              : "bg-[var(--sky-tint)] text-[var(--sky-action)]",
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <label htmlFor={inputId} className="text-sm font-medium text-[var(--ink-primary)]">
            {presentation.label}
          </label>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{presentation.description}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {fill(text.DEFAULT_LABEL, { value: setting.defaultValue, unit: presentation.unit })}
          </p>
        </div>
      </div>
      <div className="w-full shrink-0 sm:w-52">
        {isBoolean ? (
          <button
            id={inputId}
            type="button"
            role="switch"
            aria-checked={isTrueValue}
            onClick={() => onChange(isTrueValue ? "false" : "true")}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
              isTrueValue
                ? "bg-[var(--mint-action)]"
                : "bg-[var(--control-border)]"
            }`}
          >
            <span
              className={`inline-flex h-5 w-5 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
                isTrueValue ? "translate-x-6" : "translate-x-1"
              }`}
            >
              {isTrueValue && (
                <CheckIcon className="h-3 w-3 text-[var(--mint-action)]" />
              )}
            </span>
          </button>
        ) : (
          <>
            <Input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={setting.minimum ?? undefined}
              max={setting.maximum ?? undefined}
              step={1}
              required
              value={value}
              rightAction={
                <span className="-mr-3 flex shrink-0 items-center self-stretch rounded-r-lg border-l border-[var(--control-border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--ink-secondary)]">
                  {presentation.unit}
                </span>
              }
              onChange={(event) => onChange(event.target.value)}
            />
            {days && (
              <p className="mt-2 text-right">
                <span className="rounded-full bg-[var(--sky-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--sky-action)]">
                  {fill(text.DAYS_APPROX, { days })}
                </span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

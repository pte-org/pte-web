"use client";

import type { ReactElement } from "react";
import { CheckIcon, GearIcon, Input, cn, useLocale } from "@pte/ui";
import type { PlatformSettingResponse } from "@pte/api-client";
import {
  PLATFORM_SETTING_TIME_UNITS,
  type PlatformSettingKey,
  type PlatformSettingPresentation,
  type PlatformSettingsText,
} from "../constants";
import { PLATFORM_SETTING_ICONS } from "../platformSettingIcons";
import { approximateTime } from "../settingTimeConversion";

interface PlatformSettingRowProps {
  setting: PlatformSettingResponse;
  presentation: PlatformSettingPresentation;
  text: PlatformSettingsText;
  value: string;
  /** The colour of the group the row belongs to, so a glance tells the groups apart. */
  tone: "sky" | "mint" | "cream";
  onChange: (value: string) => void;
}

const APPROX_TEXT = { days: "APPROX_DAYS", hours: "APPROX_HOURS", minutes: "APPROX_MINUTES" } as const;

const TONE_CLASS = {
  sky: "bg-[var(--sky-tint)] text-[var(--sky-action)]",
  mint: "bg-[var(--mint-tint)] text-[var(--mint-action)]",
  cream: "bg-[var(--cream-tint)] text-[var(--cream-action)]",
} as const;

/**
 * One setting on one line: its name, what it does and its default on the left, a compact number field with its unit
 * on the right, so the number and its unit stay together however wide the card is. For boolean settings, renders a toggle switch.
 */
export const PlatformSettingRow = ({ setting, presentation, text, value, tone, onChange }: PlatformSettingRowProps): ReactElement => {
  const { locale } = useLocale();
  const isBoolean = presentation.isBoolean || setting.type === "BOOLEAN";
  const isTrueValue = value === "true";
  const timeUnit = PLATFORM_SETTING_TIME_UNITS[setting.key as PlatformSettingKey];
  const approximation = !isBoolean && timeUnit ? approximateTime(value, timeUnit) : null;
  const approximationText = approximation
    ? text[APPROX_TEXT[approximation.unit]].replace(
        "{value}",
        approximation.amount.toLocaleString(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 1 }),
      )
    : null;
  // A core switch that is off is easy to forget after maintenance, so its row stays tinted until it is back on.
  const isOffWarning = isBoolean && !isTrueValue && Boolean(presentation.offWarning);
  const inputId = `setting-${setting.key}`;
  const settingIcon = Object.hasOwn(PLATFORM_SETTING_ICONS, setting.key)
    ? PLATFORM_SETTING_ICONS[setting.key]
    : undefined;
  const Icon = settingIcon ?? GearIcon;

  return (
    <div
      className={cn(
        "-mx-3 flex flex-col gap-3 rounded-lg px-3 py-4 transition-colors sm:flex-row sm:items-start sm:justify-between sm:gap-8",
        // Theme-aware surfaces: a fixed light tint washed out the light text of dark mode on hover.
        isOffWarning
          ? "bg-amber-50/40 hover:bg-amber-50/70 dark:bg-amber-500/10 dark:hover:bg-amber-500/15"
          : "hover:bg-[var(--surface-subtle)]",
      )}
    >
      <div className="flex min-w-0 items-start gap-3 sm:max-w-[60%]">
        <span
          aria-hidden="true"
          className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", TONE_CLASS[tone])}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <label htmlFor={inputId} className="text-sm font-medium text-[var(--ink-primary)]">
            {presentation.label}
          </label>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{presentation.description}</p>
        </div>
      </div>
      <div className={cn("w-full shrink-0 sm:w-60", isBoolean && "flex justify-end")}>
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
              className="text-right tabular-nums"
              value={value}
              rightAction={
                <span className="-mr-3 flex w-32 shrink-0 items-center justify-center self-stretch rounded-r-lg border-l border-[var(--control-border)] bg-[var(--surface-subtle)] px-3 text-xs text-[var(--ink-secondary)]">
                  {presentation.unit}
                </span>
              }
              onChange={(event) => onChange(event.target.value)}
            />
            {approximationText && (
              <p className="mt-2 text-right">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", TONE_CLASS[tone])}>
                  {approximationText}
                </span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

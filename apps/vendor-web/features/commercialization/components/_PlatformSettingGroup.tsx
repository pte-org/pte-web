"use client";

import { useState, type ReactElement } from "react";
import { DisclosureChevron } from "@pte/ui";
import type { PlatformSettingResponse } from "@pte/api-client";
import type {
  PlatformSettingKey,
  PlatformSettingPresentation,
  PlatformSettingsText,
} from "../constants";
import type { PlatformSettingGroup } from "../platformSettingGroups";
import { PlatformSettingRow } from "./PlatformSettingRow";

interface PlatformSettingGroupSectionProps {
  group: PlatformSettingGroup;
  settings: readonly PlatformSettingResponse[];
  presentations: Readonly<Record<PlatformSettingKey, PlatformSettingPresentation>>;
  text: PlatformSettingsText;
  values: Readonly<Record<string, string>>;
  onChange: (key: string, value: string) => void;
}

/**
 * One titled group of settings that folds open and closed (open at first); a group with none of its settings returned
 * by the API is not shown. Folding only hides the rows: their unsaved values stay in the form.
 */
export const PlatformSettingGroupSection = ({
  group,
  settings,
  presentations,
  text,
  values,
  onChange,
}: PlatformSettingGroupSectionProps): ReactElement | null => {
  const [isOpen, setOpen] = useState(true);
  const rows = group.keys.flatMap((key) => {
    const setting = settings.find((candidate) => candidate.key === key);
    const presentation = presentations[key];
    return setting && presentation ? [{ setting, presentation }] : [];
  });
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby={`platform-settings-${group.id}`} className="space-y-1">
      <button
        type="button"
        id={`platform-settings-${group.id}`}
        aria-expanded={isOpen}
        aria-controls={`platform-settings-${group.id}-rows`}
        onClick={() => setOpen((open) => !open)}
        className="flex w-full items-start gap-2 border-b border-[var(--shell-border)] pb-2 text-left"
      >
        <span className="mt-0.5">
          <DisclosureChevron expanded={isOpen} />
        </span>
        <span>
          <span className="block text-sm font-semibold text-[var(--ink-primary)]">
            {group.title}
          </span>
          <span className="block text-xs text-[var(--ink-muted)]">{group.description}</span>
        </span>
      </button>
      <div
        id={`platform-settings-${group.id}-rows`}
        hidden={!isOpen}
        className="divide-y divide-[var(--shell-border)]"
      >
        {rows.map(({ setting, presentation }) => (
          <PlatformSettingRow
            key={setting.key}
            setting={setting}
            presentation={presentation}
            text={text}
            value={values[setting.key] ?? setting.value}
            onChange={(value) => onChange(setting.key, value)}
          />
        ))}
      </div>
    </section>
  );
};

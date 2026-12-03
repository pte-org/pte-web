"use client";

import type { ReactElement, ReactNode } from "react";
import { CollapsibleSection } from "@pte/ui";
import type { PlatformSettingResponse } from "@pte/api-client";
import type {
  PlatformSettingKey,
  PlatformSettingPresentation,
  PlatformSettingsText,
} from "../constants";
import type { PlatformSettingGroup } from "../platformSettingGroups";
import { PlatformSettingRow } from "./PlatformSettingRow";

interface PlatformSettingGroupSectionProps {
  group: Pick<PlatformSettingGroup, "id" | "title" | "description" | "tone"> & { keys: readonly PlatformSettingKey[] };
  settings: readonly PlatformSettingResponse[];
  presentations: Readonly<Record<PlatformSettingKey, PlatformSettingPresentation>>;
  text: PlatformSettingsText;
  values: Readonly<Record<string, string>>;
  onChange: (key: string, value: string) => void;
  /** A note that belongs to this group only, shown under its rows. */
  note?: ReactNode;
}

/**
 * One card per group of settings, folded or opened from its title; a group none of whose settings the API returned is
 * not shown. A folded group keeps its unsaved values, which live in the form around it.
 */
export const PlatformSettingGroupSection = ({
  group,
  settings,
  presentations,
  text,
  values,
  onChange,
  note,
}: PlatformSettingGroupSectionProps): ReactElement | null => {
  const rows = group.keys.flatMap((key) => {
    const setting = settings.find((candidate) => candidate.key === key);
    const presentation = presentations[key];
    return setting && presentation ? [{ setting, presentation }] : [];
  });
  if (rows.length === 0) return null;

  return (
    <CollapsibleSection
      title={group.title}
      subtitle={group.description}
      chevronAtEnd
      className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-5 shadow-card"
    >
      <div className="divide-y divide-[var(--shell-border)]">
        {rows.map(({ setting, presentation }) => (
          <PlatformSettingRow
            key={setting.key}
            setting={setting}
            presentation={presentation}
            text={text}
            tone={group.tone}
            value={values[setting.key] ?? setting.value}
            onChange={(value) => onChange(setting.key, value)}
          />
        ))}
      </div>
      {note}
    </CollapsibleSection>
  );
};
